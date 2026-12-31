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
        Schema::table('questions', function (Blueprint $table): void {
            $table->foreignId('teacher_id')->nullable()->after('id')->constrained()->nullOnDelete();
        });

        DB::table('questions')->orderBy('id')->eachById(function (object $question): void {
            $assignments = DB::table('teacher_assignments')
                ->join('classrooms', 'classrooms.id', '=', 'teacher_assignments.classroom_id')
                ->where('teacher_assignments.subject_id', $question->subject_id)
                ->where('teacher_assignments.is_active', true)
                ->when($question->grade_id !== null, fn ($query) => $query->where('classrooms.grade_id', $question->grade_id))
                ->when($question->semester_id !== null, fn ($query) => $query->where('teacher_assignments.semester_id', $question->semester_id))
                ->distinct()
                ->pluck('teacher_assignments.teacher_id');

            if ($assignments->count() === 1) {
                DB::table('questions')->where('id', $question->id)->update(['teacher_id' => $assignments->first()]);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('questions', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('teacher_id');
        });
    }
};
