<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('academic_years', function (Blueprint $table): void {
            $table->boolean('is_default')->default(false)->after('is_active');
        });

        $firstAcademicYearId = DB::table('academic_years')->orderBy('id')->value('id');
        if ($firstAcademicYearId !== null) {
            DB::table('academic_years')->where('id', $firstAcademicYearId)->update(['is_default' => true]);
        }
    }

    public function down(): void
    {
        Schema::table('academic_years', function (Blueprint $table): void {
            $table->dropColumn('is_default');
        });
    }
};
