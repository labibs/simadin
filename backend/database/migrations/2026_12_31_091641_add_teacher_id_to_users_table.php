<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->foreignId('teacher_id')->nullable()->after('id')->constrained()->nullOnDelete()->unique();
        });

        DB::table('users')->whereNotNull('email')->orderBy('id')->eachById(function (object $user): void {
            $teacherId = DB::table('teachers')->where('email', $user->email)->value('id');
            if ($teacherId !== null) {
                DB::table('users')->where('id', $user->id)->update(['teacher_id' => $teacherId]);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique('users_teacher_id_unique');
            $table->dropConstrainedForeignId('teacher_id');
        });
    }
};
