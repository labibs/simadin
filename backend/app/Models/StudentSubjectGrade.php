<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentSubjectGrade extends Model
{
    protected $fillable = ['student_enrollment_id', 'teacher_assignment_id', 'component_name', 'raw_score', 'predicate', 'note', 'version'];

    protected function casts(): array
    {
        return ['raw_score' => 'decimal:2', 'version' => 'integer'];
    }

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(StudentEnrollment::class, 'student_enrollment_id');
    }

    public function assignment(): BelongsTo
    {
        return $this->belongsTo(TeacherAssignment::class, 'teacher_assignment_id');
    }
}
