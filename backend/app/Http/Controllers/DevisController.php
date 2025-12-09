<?php

namespace App\Http\Controllers;

use App\Models\Devis;
use App\Models\Project; // ⚠️ Import du modèle Project (anglais)
use App\Models\Contact;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;
use OpenAI\Laravel\Facades\OpenAI;

class DevisController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        try {
            // ⚠️ Relation corrigée 'project' au lieu de 'projet'
            $devis = Devis::with('project')->get();

            return response()->json([
                'success' => true,
                'data' => $devis,
                'message' => 'Liste des devis récupérée avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                // ⚠️ Corrigé: 'id_project' et table 'project' (anglais)
                'id_project' => 'required|exists:project,id',
                'numero_devis' => 'required|string|unique:devis,numero_devis',
                'montant_total' => 'required|numeric|min:0',
                'devise' => 'required|string|max:10',
                'jours_validite' => 'required|integer|min:1',
                'statut' => 'required|in:brouillon,valide,envoye',
                'description' => 'nullable|string',
                'quantite' => 'required|integer|min:1',
                'prix_unitaire' => 'required|numeric|min:0',
                'categorie' => 'nullable|string|max:100'
            ]);

            $devis = Devis::create($validated);

            return response()->json([
                'success' => true,
                'data' => $devis->load('project'),
                'message' => 'Devis créé avec succès'
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        try {
            $devis = Devis::with('project')->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $devis,
                'message' => 'Devis récupéré avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Devis non trouvé',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        try {
            $devis = Devis::findOrFail($id);

            $validated = $request->validate([
                // ⚠️ Corrigé: 'id_project' et table 'project'
                'id_project' => 'sometimes|exists:project,id',
                'numero_devis' => 'sometimes|string|unique:devis,numero_devis,' . $id . ',id_devis',
                'montant_total' => 'sometimes|numeric|min:0',
                'devise' => 'sometimes|string|max:10',
                'jours_validite' => 'sometimes|integer|min:1',
                'statut' => 'sometimes|in:brouillon,valide,envoye',
                'description' => 'nullable|string',
                'quantite' => 'sometimes|integer|min:1',
                'prix_unitaire' => 'sometimes|numeric|min:0',
                'categorie' => 'nullable|string|max:100'
            ]);

            $devis->update($validated);

            return response()->json([
                'success' => true,
                'data' => $devis->load('project'),
                'message' => 'Devis mis à jour avec succès'
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        try {
            $devis = Devis::findOrFail($id);
            $devis->delete();

            return response()->json([
                'success' => true,
                'message' => 'Devis supprimé avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression du devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour le statut d'un devis
     */
    public function updateStatut(Request $request, string $id): JsonResponse
    {
        try {
            $devis = Devis::findOrFail($id);

            $validated = $request->validate([
                'statut' => 'required|in:brouillon,valide,envoye'
            ]);

            $devis->update($validated);

            return response()->json([
                'success' => true,
                'data' => $devis,
                'message' => 'Statut du devis mis à jour avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du statut',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Télécharger le fichier Excel
     */
    public function downloadExcel(string $id)
    {
        try {
            $devis = Devis::findOrFail($id);

            if (!$devis->chemin_fichier_excel || !Storage::exists($devis->chemin_fichier_excel)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Fichier Excel non disponible'
                ], 404);
            }

            return Storage::download($devis->chemin_fichier_excel, "devis-{$devis->numero_devis}.xlsx");

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du téléchargement du fichier',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Dupliquer un devis
     */
    public function duplicate(string $id): JsonResponse
    {
        try {
            $originalDevis = Devis::findOrFail($id);

            $newDevis = $originalDevis->replicate();
            $newDevis->numero_devis = $this->generateNewDevisNumber($originalDevis->numero_devis);
            $newDevis->statut = 'brouillon';
            $newDevis->date_generation = Carbon::now();
            $newDevis->save();

            return response()->json([
                'success' => true,
                'data' => $newDevis->load('project'),
                'message' => 'Devis dupliqué avec succès'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la duplication du devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Générer un nouveau numéro de devis pour la duplication
     */
    private function generateNewDevisNumber(string $originalNumber): string
    {
        $baseNumber = preg_replace('/-COPY(\d*)$/', '', $originalNumber);
        $latestCopy = Devis::where('numero_devis', 'LIKE', $baseNumber . '-COPY%')
            ->orderBy('numero_devis', 'desc')
            ->first();

        if ($latestCopy) {
            $copyNumber = intval(preg_replace('/.*-COPY(\d+)$/', '$1', $latestCopy->numero_devis)) + 1;
            return $baseNumber . '-COPY' . $copyNumber;
        }

        return $baseNumber . '-COPY1';
    }

    /**
     * Obtenir les statistiques des devis
     */
    public function stats(): JsonResponse
    {
        try {
            $total = Devis::count();
            $brouillon = Devis::where('statut', 'brouillon')->count();
            $valide = Devis::where('statut', 'valide')->count();
            $envoye = Devis::where('statut', 'envoye')->count();

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $total,
                    'brouillon' => $brouillon,
                    'valide' => $valide,
                    'envoye' => $envoye
                ],
                'message' => 'Statistiques récupérées avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Générer un devis depuis un projet
     */
    public function generateFromProject(Request $request, $projectId): JsonResponse
    {
        try {
            Log::info('Début génération devis depuis project', [
                'project_id' => $projectId,
                'donnees' => $request->all()
            ]);

            // Trouver le projet
            $project = Project::find($projectId);
            if (!$project) {
                return response()->json([
                    'success' => false,
                    'message' => 'Project non trouvé'
                ], 404);
            }

            // Valider les données
            $validated = $request->validate([
                'description' => 'sometimes|string',
                'contact_id' => 'sometimes|exists:contacts,id'
            ]);

            // Générer les données du devis
            $devisData = $this->generateDevisData($project, $validated);

            // Générer un numéro de devis unique
            $numeroDevis = $this->generateDevisNumber();

            // Créer le devis dans la base de données
            $devis = Devis::create([
                'id_project' => $projectId, // ⚠️ 'id_project' et non 'id_projet'
                'numero_devis' => $numeroDevis,
                'montant_total' => $devisData['total_amount'],
                'devise' => $devisData['currency'] ?? 'EUR',
                'jours_validite' => $devisData['validity_days'] ?? 30,
                'statut' => 'brouillon',
                'description' => $validated['description'] ?? $project->description ?? 'Devis généré automatiquement',
                'quantite' => 1,
                'prix_unitaire' => $devisData['total_amount'],
                'categorie' => $devisData['category'] ?? 'Général',
                'date_generation' => Carbon::now(),
                'items_data' => json_encode($devisData['items'] ?? [])
            ]);

            Log::info('Devis généré avec succès', [
                'devis_id' => $devis->id_devis,
                'numero_devis' => $numeroDevis
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Devis généré avec succès',
                'quote' => $devis->load('project')
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Erreur validation génération devis', [
                'errors' => $e->errors()
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur génération devis', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la génération du devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Générer un devis sans projet (nouveau projet)
     */
    public function generateNewDevis(Request $request): JsonResponse
    {
        try {
            Log::info('Début génération nouveau devis', [
                'donnees' => $request->all()
            ]);

            // Valider les données
            $validated = $request->validate([
                'description' => 'required|string|min:10',
                'contact_id' => 'sometimes|exists:contacts,id',
                'project_title' => 'sometimes|string'
            ]);

            // Générer les données du devis
            $devisData = $this->generateDevisData(null, $validated);

            // Générer un numéro de devis unique
            $numeroDevis = $this->generateDevisNumber();

            // Créer le devis dans la base de données
            $devis = Devis::create([
                'numero_devis' => $numeroDevis,
                'montant_total' => $devisData['total_amount'],
                'devise' => $devisData['currency'] ?? 'EUR',
                'jours_validite' => $devisData['validity_days'] ?? 30,
                'statut' => 'brouillon',
                'description' => $validated['description'],
                'quantite' => 1,
                'prix_unitaire' => $devisData['total_amount'],
                'categorie' => $devisData['category'] ?? 'Général',
                'date_generation' => Carbon::now(),
                'items_data' => json_encode($devisData['items'] ?? [])
            ]);

            Log::info('Nouveau devis généré avec succès', [
                'devis_id' => $devis->id_devis,
                'numero_devis' => $numeroDevis
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Devis généré avec succès',
                'quote' => $devis
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur génération nouveau devis', [
                'error' => $e->getMessage()
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la génération du devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Méthode privée: Générer les données du devis
     */
    private function generateDevisData($project, $data)
    {
        $description = $data['description'] ?? ($project ? $project->description : 'Description du project');

        // Logique simple de calcul
        $baseAmount = strlen($description) * 10;
        $totalAmount = max(500, min($baseAmount, 10000));

        return [
            'total_amount' => $totalAmount,
            'currency' => 'EUR',
            'validity_days' => 30,
            'category' => 'Développement',
            'items' => [
                [
                    'description' => 'Développement et conception',
                    'quantity' => 1,
                    'unit_price' => $totalAmount * 0.7,
                    'total' => $totalAmount * 0.7
                ],
                [
                    'description' => 'Services annexes',
                    'quantity' => 1,
                    'unit_price' => $totalAmount * 0.3,
                    'total' => $totalAmount * 0.3
                ]
            ]
        ];
    }


public function generateDevisFromAI(Request $request)
{
    $description = $request->input('description');

    try {
        $response = OpenAI::responses()->create([
            'model' => 'gpt-5.1',
            'input' => "Génère un devis détaillé pour le projet suivant : $description",
            'temperature' => 0.5, // optionnel : créativité contrôlée
        ]);

        $aiText = $response->output_text;

        $devis = Devis::create([
            'numero_devis' => $this->generateDevisNumber(),
            'description' => $aiText,
            'montant_total' => 0, // à calculer si nécessaire
            'devise' => 'EUR',
            'statut' => 'brouillon',
            'date_generation' => now(),
        ]);

        return response()->json([
            'success' => true,
            'quote' => $devis,
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la génération AI',
            'error' => $e->getMessage()
        ], 500);
    }
}

    /**
     * Méthode privée: Générer un numéro de devis unique
     */
    private function generateDevisNumber(): string
    {
        $date = now()->format('Ymd');
        $lastDevis = Devis::where('numero_devis', 'LIKE', 'DEV-' . $date . '-%')
            ->orderBy('numero_devis', 'desc')
            ->first();

        if ($lastDevis) {
            $lastNumber = intval(substr($lastDevis->numero_devis, -3));
            $newNumber = str_pad($lastNumber + 1, 3, '0', STR_PAD_LEFT);
        } else {
            $newNumber = '001';
        }

        return 'DEV-' . $date . '-' . $newNumber;
    }
}