<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentAssessment extends Model
{
    protected $fillable = ['student_enrollment_id', 'semester_id', 'category', 'name', 'raw_score', 'predicate', 'kkm', 'note', 'version'];

    protected function casts(): array
    {
        return ['raw_score' => 'decimal:2', 'kkm' => 'decimal:2', 'version' => 'integer'];
    }

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(StudentEnrollment::class, 'student_enrollment_id');
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }
}
