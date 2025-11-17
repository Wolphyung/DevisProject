<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProjectController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $userId = auth()->id();
        
        $projects = Project::forUser($userId)
            ->when($request->status && $request->status !== 'all', function($query) use ($request) {
                return $query->withStatus($request->status);
            })
            ->when($request->search, function($query) use ($request) {
                return $query->where(function($q) use ($request) {
                    $q->where('title', 'like', '%' . $request->search . '%')
                      ->orWhere('description', 'like', '%' . $request->search . '%');
                });
            })
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $projects
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'estimated_budget' => 'nullable|numeric|min:0',
            'prix' => 'nullable|numeric|min:0',
            'files.*' => 'nullable|file|max:10240' // 10MB max
        ]);

        try {
            $projectData = [
                'user_id' => auth()->id(),
                'title' => $request->title,
                'description' => $request->description,
                'status' => 'brouillon',
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'estimated_budget' => $request->estimated_budget,
                'prix' => $request->prix,
            ];

            // Créer le projet
            $project = Project::create($projectData);

            // Gérer les fichiers uploadés
            $uploadedFiles = [];
            if ($request->hasFile('files')) {
                foreach ($request->file('files') as $file) {
                    $fileName = time() . '_' . $file->getClientOriginalName();
                    $filePath = $file->storeAs('projects/' . $project->id, $fileName, 'public');
                    
                    $uploadedFiles[] = [
                        'file_name' => $fileName,
                        'file_path' => $filePath,
                        'file_type' => $file->getClientMimeType(),
                        'file_size' => $file->getSize(),
                        'original_name' => $file->getClientOriginalName()
                    ];

                    // Si vous utilisez la table pivot
                    ProjectFile::create([
                        'project_id' => $project->id,
                        'file_name' => $fileName,
                        'file_path' => $filePath,
                        'file_type' => $file->getClientMimeType(),
                        'file_size' => $file->getSize(),
                        'original_name' => $file->getClientOriginalName()
                    ]);
                }

                // Mettre à jour la colonne fichiers si vous utilisez JSON
                $project->update(['fichiers' => $uploadedFiles]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Projet créé avec succès',
                'data' => $project->load('files')
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du projet',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Project $project)
    {
        // Vérifier que l'utilisateur peut voir ce projet
        if ($project->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $project->load(['user', 'files'])
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Project $project)
    {
        // Vérifier les autorisations
        if ($project->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'status' => 'sometimes|in:brouillon,en_cours,termine,annule',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'estimated_budget' => 'nullable|numeric|min:0',
            'prix' => 'nullable|numeric|min:0',
        ]);

        $project->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Projet mis à jour avec succès',
            'data' => $project
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Project $project)
    {
        // Vérifier les autorisations
        if ($project->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Supprimer les fichiers associés
        foreach ($project->files as $file) {
            Storage::disk('public')->delete($file->file_path);
            $file->delete();
        }

        $project->delete();

        return response()->json([
            'success' => true,
            'message' => 'Projet supprimé avec succès'
        ]);
    }
}