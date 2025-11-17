<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ProjectVisiteur;

class ProjectVisiteurController extends Controller
{
    // Enregistrer un projet visiteur
    public function store(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'description' => 'required|string',
            'date' => 'required|date',
            'file' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:4096',
        ]);

        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store('projectvisiteur_files', 'public');
        }

        ProjectVisiteur::create([
            'email' => $request->email,
            'description' => $request->description,
            'date_souhaitee' => $request->date,
            'file_path' => $filePath,
        ]);

        return response()->json(['message' => 'Projet visiteur enregistré']);
    }

    // Nouvelle fonction pour afficher tous les projets visiteurs
    public function index()
    {
        $projects = ProjectVisiteur::orderBy('created_at', 'desc')->get();
        return response()->json($projects);
    }

    // Facultatif : afficher un projet spécifique
    public function show($id)
    {
        $project = ProjectVisiteur::find($id);
        if (!$project) {
            return response()->json(['message' => 'Projet non trouvé'], 404);
        }
        return response()->json($project);
    }
}
