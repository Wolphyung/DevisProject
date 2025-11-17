<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\SavedDashboard;
use App\Exports\DashboardExport;
use Maatwebsite\Excel\Facades\Excel;

class DashboardController extends Controller
{
    public function getDashboardStats()
    {
        // Implémentez votre logique pour les stats du dashboard
        return response()->json([
            'totalQuotes' => 0,
            'acceptedQuotes' => 0,
            // ... autres stats
        ]);
    }

    public function saveDashboardData(Request $request)
    {
        try {
            $user = auth()->user();
            $dashboardData = $request->all();

            $savedData = SavedDashboard::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'data' => json_encode($dashboardData),
                    'saved_at' => now()
                ]
            );

            return response()->json([
                'success' => true,
                'message' => 'Données sauvegardées avec succès',
                'data' => $savedData
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la sauvegarde',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getSavedDashboardData()
    {
        try {
            $user = auth()->user();
            $savedData = SavedDashboard::where('user_id', $user->id)->first();

            return response()->json([
                'success' => true,
                'data' => $savedData ? json_decode($savedData->data, true) : null
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function exportDashboardData(Request $request)
    {
        try {
            $exportData = $request->all();

            return Excel::download(new DashboardExport($exportData), 'dashboard-export.xlsx');

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'export',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Ajoutez les autres méthodes pour les stats...
    public function getQuoteStats()
    {
        // Logique pour les stats des devis
    }

    public function getProjectStats()
    {
        // Logique pour les stats des projets
    }

    public function getClientStats()
    {
        // Logique pour les stats des clients
    }

    public function getMonthlyStats(Request $request)
    {
        $year = $request->get('year', date('Y'));
        // Logique pour les stats mensuelles
    }

    public function getConversionRates()
    {
        // Logique pour les taux de conversion
    }
}
