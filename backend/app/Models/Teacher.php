<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Teacher extends Model
{
    protected $fillable = ['teacher_number', 'name', 'email', 'phone', 'status'];

    public function assignments(): HasMany { return $this->hasMany(TeacherAssignment::class); }
    public function homeroomAssignments(): HasMany { return $this->hasMany(HomeroomAssignment::class); }
}
