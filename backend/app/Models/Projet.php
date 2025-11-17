<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Projet extends Model
{
    protected $primaryKey = 'id_projet';
    public $timestamps = false;

    protected $fillable = [
        'id_user',
        'titre',
        'description',
        'statut',
        'date_creation',
        'start_date',
        'end_date',
        'estimated_budget',
        'prix'
    ];

    // Relation avec les fichiers
    public function fichiers()
    {
        return $this->hasMany(FichierProjet::class, 'id_projet');
    }
}
