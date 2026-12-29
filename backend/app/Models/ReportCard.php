<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ReportCard extends Model
{
    protected $fillable = ['classroom_id', 'semester_id', 'status', 'review_note', 'version'];

    protected function casts(): array { return ['version' => 'integer']; }
    public function classroom(): BelongsTo { return $this->belongsTo(Classroom::class); }
    public function semester(): BelongsTo { return $this->belongsTo(Semester::class); }
    public function statusHistories(): HasMany { return $this->hasMany(ReportCardStatusHistory::class); }
}
