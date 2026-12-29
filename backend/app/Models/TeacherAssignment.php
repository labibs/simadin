<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TeacherAssignment extends Model
{
    protected $fillable = ['teacher_id', 'classroom_id', 'subject_id', 'semester_id', 'is_active'];

    protected function casts(): array { return ['is_active' => 'boolean']; }
    public function teacher(): BelongsTo { return $this->belongsTo(Teacher::class); }
    public function classroom(): BelongsTo { return $this->belongsTo(Classroom::class); }
    public function subject(): BelongsTo { return $this->belongsTo(Subject::class); }
    public function semester(): BelongsTo { return $this->belongsTo(Semester::class); }
    public function grades(): HasMany { return $this->hasMany(StudentSubjectGrade::class); }
}
