<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contact extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'telephone',
        'entreprise',
        'poste',
        'adresse',
        'ville',
        'code_postal',
        'pays',
        'notes',
        'source',
        'statut',
        'project_title', // Gardez l'ancien si nécessaire
        'project_description', // Gardez l'ancien si nécessaire
        'file_name',
        'file_path',
        'file_size',
        'file_mime_type',
        'ip_address',
        'user_agent'
    ];

    protected $casts = [
        'file_size' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];
}
