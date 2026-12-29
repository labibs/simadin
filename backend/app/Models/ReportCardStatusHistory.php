<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReportCardStatusHistory extends Model
{
    protected $fillable = ['report_card_id', 'from_status', 'to_status', 'user_id', 'reason'];
    public function reportCard(): BelongsTo { return $this->belongsTo(ReportCard::class); }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}
