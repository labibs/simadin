<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Student extends Model
{
    protected $fillable = ['student_number', 'name', 'date_of_birth', 'status'];

    protected function casts(): array { return ['date_of_birth' => 'date']; }
    public function enrollments(): HasMany { return $this->hasMany(StudentEnrollment::class); }
}
