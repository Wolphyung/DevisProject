<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Projet;
use App\Models\FichierProjet;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

class ProjetController extends Controller
{
    public function store(Request $request)
    {
        // Validation complète avec tous les champs
        $data = $request->validate([
            'id_user' => 'required|integer',
            'titre' => 'required|string|max:255',
            'description' => 'nullable|string',
            // ✅ AJOUTER "brouillon" COMME STATUT VALIDE
            'statut' => 'required|in:en_cours,termine,annule,brouillon',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'estimated_budget' => 'nullable|numeric',
            'prix' => 'nullable|numeric'
        ]);

        // Ajouter la date de création
        $data['date_creation'] = Carbon::now();

        // Création du projet
        $projet = Projet::create($data);

        // Gestion des fichiers
        if ($request->hasFile('fichiers')) {
            foreach ($request->file('fichiers') as $fichier) {
                $nomFichier = time() . '_' . $fichier->getClientOriginalName();
                $chemin = $fichier->storeAs('projets/' . $projet->id_projet, $nomFichier, 'public');

                FichierProjet::create([
                    'id_projet' => $projet->id_projet,
                    'nom_fichier' => $fichier->getClientOriginalName(),
                    'chemin_fichier' => $chemin,
                    'taille' => $fichier->getSize(),
                    'type_mime' => $fichier->getMimeType(),
                ]);
            }
        }

        return response()->json([
            'message' => 'Projet créé avec succès',
            'data' => $projet,
            'fichiers' => $projet->fichiers ?? []
        ], 201);
    }

    public function index()
    {
        $projets = Projet::all();
        return response()->json(['data' => $projets]);
    }

    public function getFichiers($id)
    {
        $projet = Projet::find($id);

        if (!$projet) {
            return response()->json(['message' => 'Projet non trouvé'], 404);
        }

        // Récupérer les fichiers associés au projet
        $fichiers = FichierProjet::where('id_projet', $id)->get();

        return response()->json([
            'data' => $fichiers
        ]);
    }

    // Méthode pour afficher un projet spécifique
    public function show($id)
    {
        $projet = Projet::find($id);

        if (!$projet) {
            return response()->json(['message' => 'Projet non trouvé'], 404);
        }

        return response()->json([
            'data' => $projet
        ]);
    }

    // Méthode pour mettre à jour un projet
    public function update(Request $request, $id)
    {
        $projet = Projet::find($id);

        if (!$projet) {
            return response()->json(['message' => 'Projet non trouvé'], 404);
        }

        // ✅ AJOUTER "brouillon" DANS LA VALIDATION UPDATE AUSSI
        $data = $request->validate([
            'titre' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'statut' => 'sometimes|in:en_cours,termine,annule,brouillon',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'estimated_budget' => 'nullable|numeric',
            'prix' => 'nullable|numeric'
        ]);

        $projet->update($data);

        return response()->json([
            'message' => 'Projet mis à jour avec succès',
            'data' => $projet
        ]);
    }

    // Méthode pour supprimer un projet
    public function destroy($id)
    {
        $projet = Projet::find($id);

        if (!$projet) {
            return response()->json(['message' => 'Projet non trouvé'], 404);
        }

        // Supprimer les fichiers associés
        $fichiers = FichierProjet::where('id_projet', $id)->get();
        foreach ($fichiers as $fichier) {
            // Supprimer le fichier physique du stockage
            Storage::disk('public')->delete($fichier->chemin_fichier);
            // Supprimer l'entrée en base de données
            $fichier->delete();
        }

        $projet->delete();

        return response()->json([
            'message' => 'Projet supprimé avec succès'
        ]);
    }
}
