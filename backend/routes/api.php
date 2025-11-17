<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\ProjetController;
use App\Http\Controllers\DevisController;
use App\Http\Controllers\AIController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\ProjectVisiteurController;

use App\Http\Controllers\ProjectController;





    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store']);
    Route::get('/projects/{project}', [ProjectController::class, 'show']);
    Route::put('/projects/{project}', [ProjectController::class, 'update']);
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);
// -------------------------
// Routes publiques
// -------------------------

Route::post('/register', [RegisterController::class, 'register']);
Route::post('/login', [LoginController::class, 'login']);
Route::post('/forgot-password', [App\Http\Controllers\Auth\ForgotPasswordController::class, 'sendResetLinkEmail']);
Route::post('/reset-password', [App\Http\Controllers\Auth\ResetPasswordController::class, 'reset']);

// Routes visiteurs projets
Route::post('/projectvisiteur', [ProjectVisiteurController::class, 'store']);
Route::get('/project-visiteurs', [ProjectVisiteurController::class, 'index']);
Route::get('/project-visiteurs/{id}', [ProjectVisiteurController::class, 'show']);

// -------------------------
// Routes protégées avec Sanctum
// -------------------------
Route::middleware('auth:sanctum')->group(function () {

    // Profil utilisateur
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::post('/logout', [LoginController::class, 'logout']);

    Route::prefix('user')->group(function () {
        Route::get('/profile', [UserController::class, 'getProfile']);
        Route::put('/profile', [UserController::class, 'updateProfile']);
        Route::put('/password', [UserController::class, 'changePassword']);
        Route::put('/preferences', [UserController::class, 'updatePreferences']);
        Route::post('/avatar', [UserController::class, 'uploadAvatar']);
    });

    // Routes projets
    Route::prefix('projects')->group(function () {
        Route::get('/', [ProjetController::class, 'index']);           // Liste tous les projets
        Route::post('/', [ProjetController::class, 'store']);          // Créer un projet
        Route::get('/{id}', [ProjetController::class, 'show']);        // Afficher un projet
        Route::put('/{id}', [ProjetController::class, 'update']);     // Modifier un projet
        Route::delete('/{id}', [ProjetController::class, 'destroy']); // Supprimer un projet
        Route::get('/{id}/files', [ProjetController::class, 'getFichiers']); // Fichiers du projet
    });

    // Routes devis
    Route::prefix('devis')->group(function () {
        Route::get('/', [DevisController::class, 'index']);
        Route::post('/', [DevisController::class, 'store']);
        Route::get('/{id}', [DevisController::class, 'show']);
        Route::put('/{id}', [DevisController::class, 'update']);
        Route::delete('/{id}', [DevisController::class, 'destroy']);
    });

    // Routes contacts
    Route::prefix('contacts')->group(function () {
        Route::get('/', [ContactController::class, 'index']);
        Route::post('/', [ContactController::class, 'store']);
        Route::get('/{id}', [ContactController::class, 'show']);
        Route::put('/{id}', [ContactController::class, 'update']);
        Route::delete('/{id}', [ContactController::class, 'destroy']);
    });

    // Routes fichiers
    Route::prefix('files')->group(function () {
        Route::post('/upload', [FileController::class, 'upload']);
        Route::get('/{id}', [FileController::class, 'getFile']);
        Route::get('/{id}/download', [FileController::class, 'download']);
        Route::delete('/{id}', [FileController::class, 'delete']);
    });

    // IA
    Route::prefix('ai')->group(function () {
        Route::post('/generate-quote', [AIController::class, 'generateQuote']);
        Route::post('/analyze-files', [AIController::class, 'analyzeFiles']);
        Route::post('/suggest-improvements', [AIController::class, 'suggestImprovements']);
    });

    // Dashboard / statistiques
    Route::prefix('statistiques')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'getDashboardStats']);
        Route::get('/devis', [DashboardController::class, 'getQuoteStats']);
        Route::get('/projets', [DashboardController::class, 'getProjectStats']);
        Route::get('/clients', [DashboardController::class, 'getClientStats']);
        Route::get('/monthly', [DashboardController::class, 'getMonthlyStats']);
        Route::get('/conversion-rates', [DashboardController::class, 'getConversionRates']);
    });

});
