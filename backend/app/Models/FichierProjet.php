<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FichierProjet extends Model
{
    protected $primaryKey = 'id_fichier';
    public $timestamps = false;

    protected $fillable = [
        'id_projet',
        'nom_fichier',
        'chemin_fichier',
        'taille',
        'type_mime'
    ];

    public function projet()
    {
        return $this->belongsTo(Projet::class, 'id_projet');
    }
}
