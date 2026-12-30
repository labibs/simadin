<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subjects', function (Blueprint $table): void {
            $table->string('kitab', 160)->nullable()->after('name');
            $table->decimal('kkm', 8, 2)->nullable()->after('kitab');
        });

        Schema::table('student_subject_grades', function (Blueprint $table): void {
            $table->string('predicate', 20)->nullable()->after('raw_score');
        });

        Schema::table('student_assessments', function (Blueprint $table): void {
            $table->string('predicate', 20)->nullable()->after('raw_score');
        });
    }

    public function down(): void
    {
        Schema::table('student_assessments', function (Blueprint $table): void {
            $table->dropColumn('predicate');
        });

        Schema::table('student_subject_grades', function (Blueprint $table): void {
            $table->dropColumn('predicate');
        });

        Schema::table('subjects', function (Blueprint $table): void {
            $table->dropColumn(['kitab', 'kkm']);
        });
    }
};
