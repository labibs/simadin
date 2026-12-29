<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('questions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('subject_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('grade_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('semester_id')->nullable()->constrained()->restrictOnDelete();
            $table->string('type', 30);
            $table->string('topic')->nullable();
            $table->text('content');
            $table->json('options')->nullable();
            $table->text('answer_key')->nullable();
            $table->timestamps();
            $table->index(['subject_id', 'grade_id', 'semester_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
