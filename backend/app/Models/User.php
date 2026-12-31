<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'roles', 'is_active', 'teacher_id', 'profile_photo_path'])]
#[Hidden(['password', 'remember_token', 'profile_photo_path'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }

    public function syncTeacherRoles(): void
    {
        $teacher = $this->teacher()->first() ?? Teacher::query()->where('email', $this->email)->first();
        $roles = array_values(array_filter($this->roles ?? [], fn (string $role): bool => ! in_array($role, ['guru_mapel', 'wali_kelas'], true)));
        $attributes = [];

        if ($teacher !== null) {
            if ($this->teacher_id !== $teacher->id) {
                $attributes['teacher_id'] = $teacher->id;
            }

            if ($teacher->status === 'active' && $teacher->assignments()->where('is_active', true)->exists()) {
                $roles[] = 'guru_mapel';
            }

            if ($teacher->status === 'active' && $teacher->homeroomAssignments()->where('is_active', true)->exists()) {
                $roles[] = 'wali_kelas';
            }
        }

        $roles = array_values(array_unique($roles));
        if ($roles !== ($this->roles ?? [])) {
            $attributes['roles'] = $roles;
        }
        if ($attributes !== []) {
            $this->forceFill($attributes)->saveQuietly();
        }
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'roles' => 'array',
            'is_active' => 'boolean',
        ];
    }
}
