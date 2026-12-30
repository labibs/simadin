<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_assessments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('student_enrollment_id')->constrained()->restrictOnDelete();
            $table->foreignId('semester_id')->constrained()->restrictOnDelete();
            $table->string('category', 40)->default('local_content');
            $table->string('name', 160);
            $table->decimal('raw_score', 8, 2)->nullable();
            $table->decimal('kkm', 8, 2)->nullable();
            $table->text('note')->nullable();
            $table->unsignedInteger('version')->default(1);
            $table->timestamps();
            $table->unique(['student_enrollment_id', 'semester_id', 'category', 'name'], 'student_assessment_scope_unique');
            $table->index(['semester_id', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_assessments');
    }
};
