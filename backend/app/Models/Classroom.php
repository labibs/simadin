<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Classroom extends Model
{
    protected $fillable = ['academic_year_id', 'grade_id', 'name', 'is_active'];

    protected function casts(): array { return ['is_active' => 'boolean']; }
    public function academicYear(): BelongsTo { return $this->belongsTo(AcademicYear::class); }
    public function grade(): BelongsTo { return $this->belongsTo(Grade::class); }
    public function enrollments(): HasMany { return $this->hasMany(StudentEnrollment::class); }
    public function teacherAssignments(): HasMany { return $this->hasMany(TeacherAssignment::class); }
    public function homeroomAssignments(): HasMany { return $this->hasMany(HomeroomAssignment::class); }
    public function reportCards(): HasMany { return $this->hasMany(ReportCard::class); }
}
