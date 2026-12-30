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
        Schema::create('subject_offerings', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('grade_id')->constrained()->restrictOnDelete();
            $table->foreignId('subject_id')->constrained()->restrictOnDelete();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['grade_id', 'subject_id']);
        });

        $existingOfferings = DB::table('teacher_assignments')
            ->join('classrooms', 'classrooms.id', '=', 'teacher_assignments.classroom_id')
            ->where('teacher_assignments.is_active', true)
            ->distinct()
            ->selectRaw('classrooms.grade_id, teacher_assignments.subject_id, 1 as is_active, CURRENT_TIMESTAMP as created_at, CURRENT_TIMESTAMP as updated_at')
            ->get()
            ->map(fn (object $offering): array => (array) $offering)
            ->all();

        if ($existingOfferings !== []) {
            DB::table('subject_offerings')->insertOrIgnore($existingOfferings);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subject_offerings');
    }
};
