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
        Schema::table('student_enrollments', function (Blueprint $table): void {
            $table->foreignId('semester_id')->nullable()->after('academic_year_id')->constrained()->restrictOnDelete();
        });

        DB::table('student_enrollments')
            ->whereNotNull('started_on')
            ->whereNotNull('ended_on')
            ->orderBy('id')
            ->eachById(function (object $enrollment): void {
                $semesterId = DB::table('semesters')
                    ->where('academic_year_id', $enrollment->academic_year_id)
                    ->whereDate('starts_on', $enrollment->started_on)
                    ->whereDate('ends_on', $enrollment->ended_on)
                    ->value('id');

                if ($semesterId !== null) {
                    DB::table('student_enrollments')->where('id', $enrollment->id)->update(['semester_id' => $semesterId]);
                }
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('student_enrollments', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('semester_id');
        });
    }
};
