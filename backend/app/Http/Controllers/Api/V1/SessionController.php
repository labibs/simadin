<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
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
