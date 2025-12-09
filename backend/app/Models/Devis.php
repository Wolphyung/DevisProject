<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Devis extends Model
{
    use HasFactory;

    protected $table = 'devis';
    protected $primaryKey = 'id_devis';

    protected $fillable = [
        'id_project', // ⚠️ Changé de 'id_projet' à 'id_project' pour correspondre à la table
        'numero_devis',
        'montant_total',
        'devise',
        'jours_validite',
        'statut',
        'chemin_fichier_excel',
        'description',
        'quantite',
        'prix_unitaire',
        'categorie',
        'date_generation',
        'items_data'
    ];

    protected $casts = [
        'montant_total' => 'decimal:2',
        'prix_unitaire' => 'decimal:2',
        'date_generation' => 'datetime',
        'items_data' => 'array'
    ];

    // ⚠️ Relation corrigée avec Project (anglais)
    public function project()
    {
        return $this->belongsTo(Project::class, 'id_project', 'id');
    }

    // Accesseur pour le statut
    public function getStatutLabelAttribute()
    {
        $statuts = [
            'brouillon' => 'Brouillon',
            'valide' => 'Validé',
            'envoye' => 'Envoyé'
        ];

        return $statuts[$this->statut] ?? $this->statut;
    }

    // Scopes
    public function scopeBrouillon($query)
    {
        return $query->where('statut', 'brouillon');
    }

    public function scopeValide($query)
    {
        return $query->where('statut', 'valide');
    }

    public function scopeEnvoye($query)
    {
        return $query->where('statut', 'envoye');
    }
}