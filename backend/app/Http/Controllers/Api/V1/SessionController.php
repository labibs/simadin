<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class SessionController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email', 'max:190'],
            'password' => ['required', 'string', 'max:255'],
        ]);

        if (! Auth::attempt($credentials, false) || ! $request->user()?->is_active) {
            Auth::logout();

            throw ValidationException::withMessages([
                'email' => 'Email atau kata sandi salah, atau akun sedang nonaktif.',
            ]);
        }

        $request->session()->regenerate();
        $user = $request->user();
        $user->syncTeacherRoles();
        AuditLog::query()->create([
            'user_id' => $user->id,
            'action' => 'login',
            'entity_type' => 'users',
            'entity_id' => $user->id,
        ]);

        return response()->json(['data' => $user]);
    }

    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->syncTeacherRoles();

        return response()->json(['data' => $user]);
    }

    public function showPhoto(Request $request)
    {
        $user = $request->user();
        abort_unless($user instanceof User && filled($user->profile_photo_path), 404, 'Foto profil belum tersedia.');
        abort_unless(Storage::disk('local')->exists($user->profile_photo_path), 404, 'Foto profil tidak ditemukan.');

        return Storage::disk('local')->response($user->profile_photo_path);
    }

    public function storePhoto(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        $request->validate([
            'photo' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        $previousPath = $user->profile_photo_path;
        $path = $request->file('photo')->store('profile-photos/'.$user->id, 'local');
        if (! is_string($path) || $path === '') {
            abort(500, 'Foto profil gagal disimpan.');
        }

        $user->forceFill(['profile_photo_path' => $path])->save();
        if (filled($previousPath) && $previousPath !== $path) {
            Storage::disk('local')->delete($previousPath);
        }

        return response()->json(['message' => 'Foto profil berhasil diperbarui.']);
    }

    public function destroyPhoto(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        if (filled($user->profile_photo_path)) {
            Storage::disk('local')->delete($user->profile_photo_path);
            $user->forceFill(['profile_photo_path' => null])->save();
        }

        return response()->json(['message' => 'Foto profil berhasil dihapus.']);
    }

    public function destroy(Request $request): JsonResponse
    {
        AuditLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'logout',
            'entity_type' => 'users',
            'entity_id' => $request->user()->id,
        ]);
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Anda telah keluar.']);
    }
}
