<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Gate::define('manage-academics', fn (User $user): bool => $user->is_active && in_array('admin_yayasan', $user->roles ?? [], true));
        Gate::define('access-academics', fn (User $user): bool => $user->is_active && array_intersect(['admin_yayasan', 'guru_mapel', 'wali_kelas'], $user->roles ?? []) !== []);
    }
}
