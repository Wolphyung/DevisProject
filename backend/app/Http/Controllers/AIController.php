<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AIController extends Controller
{
    public function generateQuote(Request $request)
    {
        try {
            Log::info('Début génération devis IA', $request->all());

            // Validation des données
            $validated = $request->validate([
                'description' => 'required|string|min:10',
                'project_id' => 'sometimes|exists:projets,id_projet',
                'contact_id' => 'sometimes|exists:contacts,id'
            ]);

            // Construction du prompt IA
            $prompt = $this->buildPrompt($validated);

            // 🔄 Appel API Algion (compatible OpenAI)
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . env('AI_API_KEY'),
                'Content-Type' => 'application/json',
            ])->timeout(60)->post(env('AI_API_URL') . '/chat/completions', [
                'model' => env('AI_MODEL', 'gpt-4o-mini'),
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'Tu es un expert en création de devis détaillés pour projets digitaux.'
                    ],
                    [
                        'role' => 'user',
                        'content' => $prompt
                    ]
                ],
                'temperature' => 0.7,
                'max_tokens' => 2000
            ]);

            if (!$response->successful()) {
                Log::error('Erreur API Algion', ['response' => $response->body()]);
                return response()->json([
                    'error' => 'Erreur lors de l\'appel à l\'IA',
                    'details' => $response->body()
                ], $response->status());
            }

            $aiResponse = $response->json();
            $quoteData = $this->parseAIResponse($aiResponse);

            // Sauvegarde du devis
            $quote = $this->saveQuote($quoteData, $validated);

            Log::info('Devis généré avec succès', ['quote_id' => $quote->id]);

            return response()->json([
                'success' => true,
                'quote' => $quote,
                'ai_usage' => $aiResponse['usage'] ?? null
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur génération devis IA', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'error' => 'Erreur interne du serveur',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    private function buildPrompt($data)
    {
        $basePrompt = "Génère un devis détaillé pour un projet avec la description suivante:\n\n";
        $basePrompt .= "Description: " . $data['description'] . "\n\n";
        $basePrompt .= "Format de réponse attendu en JSON:\n";
        $basePrompt .= "{\n";
        $basePrompt .= "  \"quote_number\": \"DEV-2024-001\",\n";
        $basePrompt .= "  \"total_amount\": 5000,\n";
        $basePrompt .= "  \"currency\": \"EUR\",\n";
        $basePrompt .= "  \"validity_days\": 30,\n";
        $basePrompt .= "  \"items\": [\n";
        $basePrompt .= "    {\"description\": \"Développement frontend\", \"quantity\": 1, \"unit_price\": 2000, \"total\": 2000},\n";
        $basePrompt .= "    {\"description\": \"Développement backend\", \"quantity\": 1, \"unit_price\": 3000, \"total\": 3000}\n";
        $basePrompt .= "  ]\n";
        $basePrompt .= "}\n\n";
        $basePrompt .= "Assure-toi que le montant total corresponde à la somme des items.";

        return $basePrompt;
    }

    private function parseAIResponse($aiResponse)
    {
        $content = $aiResponse['choices'][0]['message']['content'] ?? '';
        $jsonStart = strpos($content, '{');
        $jsonEnd = strrpos($content, '}');

        if ($jsonStart === false || $jsonEnd === false) {
            throw new \Exception('Réponse IA invalide : ' . $content);
        }

        $jsonString = substr($content, $jsonStart, $jsonEnd - $jsonStart + 1);
        return json_decode($jsonString, true);
    }

    private function saveQuote($quoteData, $validated)
    {
        return \App\Models\Quote::create([
            'quote_number' => $quoteData['quote_number'],
            'total_amount' => $quoteData['total_amount'],
            'currency' => $quoteData['currency'],
            'validity_days' => $quoteData['validity_days'],
            'project_id' => $validated['project_id'] ?? null,
            'contact_id' => $validated['contact_id'] ?? null,
            'statut' => 'brouillon',
            'items' => json_encode($quoteData['items'])
        ]);
    }
}
