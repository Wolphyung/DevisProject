<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Quote extends Model
{
    use HasFactory;

    protected $fillable = [
        'number',
        'project_id',
        'client_id',
        'title',
        'description',
        'validity_days',
        'valid_until',
        'status',
        'notes',
        'terms',
        'subtotal',
        'tax_amount',
        'total',
    ];

    protected $casts = [
        'valid_until' => 'datetime',
        'subtotal' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total' => 'decimal:2',
    ];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function items()
    {
        return $this->hasMany(QuoteItem::class);
    }

    public function downloadLogs()
    {
        return $this->hasMany(QuoteDownloadLog::class);
    }
}
