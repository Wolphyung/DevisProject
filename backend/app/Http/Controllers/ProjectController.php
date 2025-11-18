<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectFile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProjectController extends Controller
{
    // GET /projects
    public function index(Request $request)
    {
        $userId = auth()->id();

        $projects = Project::where('user_id', $userId)
            ->when($request->status && $request->status !== 'all', function ($q) use ($request) {
                $q->where('status', $request->status);
            })
            ->when($request->search, function ($q) use ($request) {
                $q->where(function ($searchQ) use ($request) {
                    $searchQ->where('title', 'like', "%{$request->search}%")
                            ->orWhere('description', 'like', "%{$request->search}%");
                });
            })
            ->orderBy('created_at', 'desc')
            ->with('files')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $projects
        ]);
    }

    // POST /projects
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'estimated_budget' => 'nullable|numeric|min:0',
            'prix' => 'nullable|numeric|min:0',
            'files.*' => 'nullable|file|max:10240'
        ]);

        $project = Project::create([
            'user_id' => auth()->id(),
            'title' => $request->title,
            'description' => $request->description,
            'status' => 'brouillon',
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'estimated_budget' => $request->estimated_budget,
            'prix' => $request->prix,
        ]);

        // Upload fichiers
        if ($request->hasFile('files')) {
            foreach ($request->file('files') as $file) {

                $fileName = time() . '_' . $file->getClientOriginalName();
                $filePath = $file->storeAs("projects/{$project->id}", $fileName, 'public');

                ProjectFile::create([
                    'project_id' => $project->id,
                    'file_name' => $fileName,
                    'file_path' => $filePath,
                    'file_type' => $file->getClientMimeType(),
                    'file_size' => $file->getSize(),
                    'original_name' => $file->getClientOriginalName()
                ]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Projet créé avec succès',
            'data' => $project->load('files')
        ], 201);
    }

    // GET /projects/{id}
    public function show($id)
    {
        $project = Project::with('files')->find($id);

        if (!$project) {
            return response()->json([
                'success' => false,
                'message' => 'Projet introuvable'
            ], 404);
        }

        if ($project->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $project
        ]);
    }

    // PUT /projects/{id}
    public function update(Request $request, $id)
    {
        $project = Project::find($id);

        if (!$project) {
            return response()->json(['success' => false, 'message' => 'Projet introuvable'], 404);
        }

        if ($project->user_id !== auth()->id()) {
            return response()->json(['success' => false, 'message' => 'Accès non autorisé'], 403);
        }

        $project->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Projet mis à jour',
            'data' => $project
        ]);
    }

    // DELETE /projects/{id}
    public function destroy($id)
    {
        $project = Project::find($id);

        if (!$project) {
            return response()->json(['success' => false, 'message' => 'Projet introuvable'], 404);
        }

        if ($project->user_id !== auth()->id()) {
            return response()->json(['success' => false, 'message' => 'Accès non autorisé'], 403);
        }

        foreach ($project->files as $file) {
            Storage::disk('public')->delete($file->file_path);
            $file->delete();
        }

        $project->delete();

        return response()->json([
            'success' => true,
            'message' => 'Projet supprimé',
        ]);
    }
}
