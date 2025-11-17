<?php

namespace App\Http\Controllers;

use App\Models\Quote;
use App\Models\Project;
use App\Models\Client;
use App\Models\QuoteItem;
use App\Models\QuoteDownloadLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class QuoteController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        try {
            $quotes = Quote::with(['client', 'project', 'items'])
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $quotes,
                'message' => 'Devis récupérés avec succès'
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
    public function store(Request $request)
    {
        DB::beginTransaction();

        try {
            $validated = $request->validate([
                'project_id' => 'nullable|exists:projects,id',
                'client_id' => 'required|exists:clients,id',
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'validity_days' => 'required|integer|min:1',
                'status' => 'required|in:draft,sent,accepted,refused,expired',
                'notes' => 'nullable|string',
                'terms' => 'nullable|string',
                'items' => 'required|array|min:1',
                'items.*.description' => 'required|string',
                'items.*.quantity' => 'required|numeric|min:0',
                'items.*.unit_price' => 'required|numeric|min:0',
                'items.*.tax_rate' => 'required|numeric|min:0|max:100',
            ]);

            // Génération du numéro de devis
            $quoteNumber = $this->generateQuoteNumber();

            // Création du devis
            $quote = Quote::create([
                'number' => $quoteNumber,
                'project_id' => $validated['project_id'] ?? null,
                'client_id' => $validated['client_id'],
                'title' => $validated['title'],
                'description' => $validated['description'] ?? null,
                'validity_days' => $validated['validity_days'],
                'valid_until' => Carbon::now()->addDays($validated['validity_days']),
                'status' => $validated['status'],
                'notes' => $validated['notes'] ?? null,
                'terms' => $validated['terms'] ?? null,
                'subtotal' => 0,
                'tax_amount' => 0,
                'total' => 0,
            ]);

            // Ajout des articles
            $subtotal = 0;
            $taxAmount = 0;

            foreach ($validated['items'] as $itemData) {
                $itemTotal = $itemData['quantity'] * $itemData['unit_price'];
                $itemTax = $itemTotal * ($itemData['tax_rate'] / 100);

                $item = QuoteItem::create([
                    'quote_id' => $quote->id,
                    'description' => $itemData['description'],
                    'quantity' => $itemData['quantity'],
                    'unit_price' => $itemData['unit_price'],
                    'tax_rate' => $itemData['tax_rate'],
                    'total' => $itemTotal,
                    'tax_amount' => $itemTax,
                ]);

                $subtotal += $itemTotal;
                $taxAmount += $itemTax;
            }

            // Mise à jour des totaux
            $quote->update([
                'subtotal' => $subtotal,
                'tax_amount' => $taxAmount,
                'total' => $subtotal + $taxAmount,
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'data' => $quote->load(['client', 'project', 'items']),
                'message' => 'Devis créé avec succès'
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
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
    public function show($id)
    {
        try {
            $quote = Quote::with(['client', 'project', 'items'])->find($id);

            if (!$quote) {
                return response()->json([
                    'success' => false,
                    'message' => 'Devis non trouvé'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $quote,
                'message' => 'Devis récupéré avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération du devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        DB::beginTransaction();

        try {
            $quote = Quote::find($id);

            if (!$quote) {
                return response()->json([
                    'success' => false,
                    'message' => 'Devis non trouvé'
                ], 404);
            }

            $validated = $request->validate([
                'project_id' => 'nullable|exists:projects,id',
                'client_id' => 'sometimes|exists:clients,id',
                'title' => 'sometimes|string|max:255',
                'description' => 'nullable|string',
                'validity_days' => 'sometimes|integer|min:1',
                'status' => 'sometimes|in:draft,sent,accepted,refused,expired',
                'notes' => 'nullable|string',
                'terms' => 'nullable|string',
                'items' => 'sometimes|array|min:1',
                'items.*.description' => 'required_with:items|string',
                'items.*.quantity' => 'required_with:items|numeric|min:0',
                'items.*.unit_price' => 'required_with:items|numeric|min:0',
                'items.*.tax_rate' => 'required_with:items|numeric|min:0|max:100',
            ]);

            // Mise à jour des champs de base
            $updateData = [];
            $fields = ['project_id', 'client_id', 'title', 'description', 'status', 'notes', 'terms'];

            foreach ($fields as $field) {
                if (isset($validated[$field])) {
                    $updateData[$field] = $validated[$field];
                }
            }

            // Gestion de la validité
            if (isset($validated['validity_days'])) {
                $updateData['validity_days'] = $validated['validity_days'];
                $updateData['valid_until'] = Carbon::now()->addDays($validated['validity_days']);
            }

            $quote->update($updateData);

            // Mise à jour des articles si fournis
            if (isset($validated['items'])) {
                // Supprimer les anciens articles
                $quote->items()->delete();

                $subtotal = 0;
                $taxAmount = 0;

                // Ajouter les nouveaux articles
                foreach ($validated['items'] as $itemData) {
                    $itemTotal = $itemData['quantity'] * $itemData['unit_price'];
                    $itemTax = $itemTotal * ($itemData['tax_rate'] / 100);

                    $item = QuoteItem::create([
                        'quote_id' => $quote->id,
                        'description' => $itemData['description'],
                        'quantity' => $itemData['quantity'],
                        'unit_price' => $itemData['unit_price'],
                        'tax_rate' => $itemData['tax_rate'],
                        'total' => $itemTotal,
                        'tax_amount' => $itemTax,
                    ]);

                    $subtotal += $itemTotal;
                    $taxAmount += $itemTax;
                }

                // Mise à jour des totaux
                $quote->update([
                    'subtotal' => $subtotal,
                    'tax_amount' => $taxAmount,
                    'total' => $subtotal + $taxAmount,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'data' => $quote->fresh(['client', 'project', 'items']),
                'message' => 'Devis mis à jour avec succès'
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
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
    public function destroy($id)
    {
        DB::beginTransaction();

        try {
            $quote = Quote::find($id);

            if (!$quote) {
                return response()->json([
                    'success' => false,
                    'message' => 'Devis non trouvé'
                ], 404);
            }

            // Supprimer les articles associés
            $quote->items()->delete();

            // Supprimer les logs de téléchargement
            QuoteDownloadLog::where('quote_id', $id)->delete();

            // Supprimer le devis
            $quote->delete();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Devis supprimé avec succès'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression du devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Generate quote from project
     */
    public function generateFromProject(Request $request, $projectId)
    {
        DB::beginTransaction();

        try {
            $project = Project::with(['client'])->find($projectId);

            if (!$project) {
                return response()->json([
                    'success' => false,
                    'message' => 'Projet non trouvé'
                ], 404);
            }

            $validated = $request->validate([
                'description' => 'nullable|string',
                'items' => 'sometimes|array',
                'items.*.description' => 'required_with:items|string',
                'items.*.quantity' => 'required_with:items|numeric|min:0',
                'items.*.unit_price' => 'required_with:items|numeric|min:0',
                'items.*.tax_rate' => 'required_with:items|numeric|min:0|max:100',
                'validity_days' => 'required|integer|min:1',
            ]);

            // Génération du numéro de devis
            $quoteNumber = $this->generateQuoteNumber();

            // Création du devis
            $quote = Quote::create([
                'number' => $quoteNumber,
                'project_id' => $projectId,
                'client_id' => $project->client_id,
                'title' => $project->name,
                'description' => $validated['description'] ?? $project->description,
                'validity_days' => $validated['validity_days'],
                'valid_until' => Carbon::now()->addDays($validated['validity_days']),
                'status' => 'draft',
                'subtotal' => 0,
                'tax_amount' => 0,
                'total' => 0,
            ]);

            $subtotal = 0;
            $taxAmount = 0;

            // Ajout des articles depuis le projet ou les données fournies
            if (isset($validated['items']) && count($validated['items']) > 0) {
                // Utiliser les articles fournis dans la requête
                foreach ($validated['items'] as $itemData) {
                    $itemTotal = $itemData['quantity'] * $itemData['unit_price'];
                    $itemTax = $itemTotal * ($itemData['tax_rate'] / 100);

                    $item = QuoteItem::create([
                        'quote_id' => $quote->id,
                        'description' => $itemData['description'],
                        'quantity' => $itemData['quantity'],
                        'unit_price' => $itemData['unit_price'],
                        'tax_rate' => $itemData['tax_rate'],
                        'total' => $itemTotal,
                        'tax_amount' => $itemTax,
                    ]);

                    $subtotal += $itemTotal;
                    $taxAmount += $itemTax;
                }
            } else {
                // Générer des articles par défaut basés sur le projet
                $defaultItems = [
                    [
                        'description' => 'Développement ' . $project->name,
                        'quantity' => 1,
                        'unit_price' => 1000,
                        'tax_rate' => 20,
                    ]
                ];

                foreach ($defaultItems as $itemData) {
                    $itemTotal = $itemData['quantity'] * $itemData['unit_price'];
                    $itemTax = $itemTotal * ($itemData['tax_rate'] / 100);

                    $item = QuoteItem::create([
                        'quote_id' => $quote->id,
                        'description' => $itemData['description'],
                        'quantity' => $itemData['quantity'],
                        'unit_price' => $itemData['unit_price'],
                        'tax_rate' => $itemData['tax_rate'],
                        'total' => $itemTotal,
                        'tax_amount' => $itemTax,
                    ]);

                    $subtotal += $itemTotal;
                    $taxAmount += $itemTax;
                }
            }

            // Mise à jour des totaux
            $quote->update([
                'subtotal' => $subtotal,
                'tax_amount' => $taxAmount,
                'total' => $subtotal + $taxAmount,
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'data' => [
                    'quote' => $quote->load(['client', 'project', 'items'])
                ],
                'message' => 'Devis généré à partir du projet avec succès'
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la génération du devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Download Excel file for quote
     */
    public function downloadExcel($id)
    {
        try {
            $quote = Quote::with(['client', 'project', 'items'])->find($id);

            if (!$quote) {
                return response()->json([
                    'success' => false,
                    'message' => 'Devis non trouvé'
                ], 404);
            }

            // Ici vous devriez générer le fichier Excel
            // Pour l'instant, on retourne un message de succès
            // Vous devrez intégrer votre logique de génération Excel ici

            return response()->json([
                'success' => true,
                'data' => [
                    'quote' => $quote,
                    'download_url' => null, // À remplacer par l'URL de téléchargement
                    'message' => 'Fonctionnalité Excel en cours de développement'
                ],
                'message' => 'Préparation du téléchargement Excel'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la génération du fichier Excel',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Log download action
     */
    public function logDownload(Request $request, $id)
    {
        try {
            $validated = $request->validate([
                'format' => 'required|in:excel,pdf'
            ]);

            $quote = Quote::find($id);

            if (!$quote) {
                return response()->json([
                    'success' => false,
                    'message' => 'Devis non trouvé'
                ], 404);
            }

            // Enregistrer le log de téléchargement
            QuoteDownloadLog::create([
                'quote_id' => $id,
                'format' => $validated['format'],
                'downloaded_at' => Carbon::now(),
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Téléchargement enregistré'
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
                'message' => 'Erreur lors de l\'enregistrement du log',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Log bulk export
     */
    public function logBulkExport(Request $request)
    {
        try {
            $validated = $request->validate([
                'quote_ids' => 'required|array',
                'quote_ids.*' => 'exists:quotes,id'
            ]);

            foreach ($validated['quote_ids'] as $quoteId) {
                QuoteDownloadLog::create([
                    'quote_id' => $quoteId,
                    'format' => 'excel',
                    'downloaded_at' => Carbon::now(),
                    'ip_address' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                    'is_bulk' => true,
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Export global enregistré'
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
                'message' => 'Erreur lors de l\'enregistrement de l\'export global',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update quote status
     */
    public function updateStatus(Request $request, $id)
    {
        try {
            $validated = $request->validate([
                'status' => 'required|in:draft,sent,accepted,refused,expired'
            ]);

            $quote = Quote::find($id);

            if (!$quote) {
                return response()->json([
                    'success' => false,
                    'message' => 'Devis non trouvé'
                ], 404);
            }

            $quote->update([
                'status' => $validated['status']
            ]);

            return response()->json([
                'success' => true,
                'data' => $quote->fresh(['client', 'project', 'items']),
                'message' => 'Statut du devis mis à jour'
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
                'message' => 'Erreur lors de la mise à jour du statut',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Duplicate a quote
     */
    public function duplicate($id)
    {
        DB::beginTransaction();

        try {
            $originalQuote = Quote::with(['items'])->find($id);

            if (!$originalQuote) {
                return response()->json([
                    'success' => false,
                    'message' => 'Devis non trouvé'
                ], 404);
            }

            // Génération du nouveau numéro
            $newQuoteNumber = $this->generateQuoteNumber();

            // Création du nouveau devis
            $newQuote = Quote::create([
                'number' => $newQuoteNumber,
                'project_id' => $originalQuote->project_id,
                'client_id' => $originalQuote->client_id,
                'title' => $originalQuote->title . ' (Copie)',
                'description' => $originalQuote->description,
                'validity_days' => $originalQuote->validity_days,
                'valid_until' => Carbon::now()->addDays($originalQuote->validity_days),
                'status' => 'draft',
                'notes' => $originalQuote->notes,
                'terms' => $originalQuote->terms,
                'subtotal' => $originalQuote->subtotal,
                'tax_amount' => $originalQuote->tax_amount,
                'total' => $originalQuote->total,
            ]);

            // Duplication des articles
            foreach ($originalQuote->items as $item) {
                QuoteItem::create([
                    'quote_id' => $newQuote->id,
                    'description' => $item->description,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'tax_rate' => $item->tax_rate,
                    'total' => $item->total,
                    'tax_amount' => $item->tax_amount,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'data' => $newQuote->load(['client', 'project', 'items']),
                'message' => 'Devis dupliqué avec succès'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la duplication du devis',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Generate unique quote number
     */
    private function generateQuoteNumber()
    {
        $year = Carbon::now()->year;
        $lastQuote = Quote::whereYear('created_at', $year)
            ->orderBy('created_at', 'desc')
            ->first();

        $sequence = $lastQuote ? (int) substr($lastQuote->number, -3) + 1 : 1;

        return 'DEV-' . $year . '-' . str_pad($sequence, 3, '0', STR_PAD_LEFT);
    }
}
