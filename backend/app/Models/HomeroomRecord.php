<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HomeroomRecord extends Model
{
    protected $fillable = ['student_enrollment_id', 'semester_id', 'personality_assessments', 'attendance_summary', 'development_notes', 'version'];

    protected function casts(): array { return ['personality_assessments' => 'array', 'attendance_summary' => 'array', 'version' => 'integer']; }
    public function enrollment(): BelongsTo { return $this->belongsTo(StudentEnrollment::class, 'student_enrollment_id'); }
    public function semester(): BelongsTo { return $this->belongsTo(Semester::class); }
}
