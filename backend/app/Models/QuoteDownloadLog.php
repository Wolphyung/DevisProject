<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QuoteDownloadLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'quote_id',
        'format',
        'downloaded_at',
        'ip_address',
        'user_agent',
        'is_bulk',
    ];

    protected $casts = [
        'downloaded_at' => 'datetime',
        'is_bulk' => 'boolean',
    ];

    public function quote()
    {
        return $this->belongsTo(Quote::class);
    }
}
