<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->json('roles')->nullable()->after('password');
            $table->boolean('is_active')->default(true)->after('roles');
        });

        DB::table('users')->whereNull('roles')->update(['roles' => json_encode([])]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['roles', 'is_active']);
        });
    }
};
