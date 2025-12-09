<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\DevisController;
use App\Http\Controllers\AIController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\ProjectVisiteurController;

use App\Http\Controllers\ProjectController;



// -------------------------
// Routes publiques
// -------------------------

Route::post('/register', [RegisterController::class, 'register']);
Route::post('/login', [LoginController::class, 'login']);
Route::post('/forgot-password', [App\Http\Controllers\Auth\ForgotPasswordController::class, 'sendResetLinkEmail']);
Route::post('/reset-password', [App\Http\Controllers\Auth\ResetPasswordController::class, 'reset']);

Route::post('/projectvisiteur', [ProjectVisiteurController::class, 'store']);
Route::get('/project-visiteurs', [ProjectVisiteurController::class, 'index']);
Route::get('/project-visiteurs/{id}', [ProjectVisiteurController::class, 'show']);

// -------------------------
// Routes protégées
// -------------------------

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', fn(Request $request) => $request->user());
    Route::post('/logout', [LoginController::class, 'logout']);

    // Profil utilisateur
    Route::prefix('user')->group(function () {
        Route::get('/profile', [UserController::class, 'getProfile']);
        Route::put('/profile', [UserController::class, 'updateProfile']);
        Route::put('/password', [UserController::class, 'changePassword']);
        Route::put('/preferences', [UserController::class, 'updatePreferences']);
        Route::post('/avatar', [UserController::class, 'uploadAvatar']);
    });

    // 🔥 Routes projets corrigées
    Route::prefix('projects')->group(function () {
        Route::get('/', [ProjectController::class, 'index']);
        Route::post('/', [ProjectController::class, 'store']);
        Route::get('/{id}', [ProjectController::class, 'show']);
        Route::put('/{id}', [ProjectController::class, 'update']);
        Route::delete('/{id}', [ProjectController::class, 'destroy']);
        Route::get('/{id}/files', [ProjectController::class, 'getFichiers']);
    });

    // Devis
    Route::prefix('devis')->group(function () {
        Route::get('/', [DevisController::class, 'index']);
        Route::post('/', [DevisController::class, 'store']);
        Route::get('/{id}', [DevisController::class, 'show']);
        Route::put('/{id}', [DevisController::class, 'update']);
        Route::delete('/{id}', [DevisController::class, 'destroy']);
    });

    // Contacts
    Route::prefix('contacts')->group(function () {
        Route::get('/', [ContactController::class, 'index']);
        Route::post('/', [ContactController::class, 'store']);
        Route::get('/{id}', [ContactController::class, 'show']);
        Route::put('/{id}', [ContactController::class, 'update']);
        Route::delete('/{id}', [ContactController::class, 'destroy']);
    });

    // Fichiers
    Route::prefix('files')->group(function () {
        Route::post('/upload', [FileController::class, 'upload']);
        Route::get('/{id}', [FileController::class, 'getFile']);
        Route::get('/{id}/download', [FileController::class, 'download']);
        Route::delete('/{id}', [FileController::class, 'delete']);
    });

    // Dashboard
    Route::prefix('statistiques')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'getDashboardStats']);
        Route::get('/devis', [DashboardController::class, 'getQuoteStats']);
        Route::get('/projets', [DashboardController::class, 'getProjectStats']);
        Route::get('/clients', [DashboardController::class, 'getClientStats']);
        Route::get('/monthly', [DashboardController::class, 'getMonthlyStats']);
        Route::get('/conversion-rates', [DashboardController::class, 'getConversionRates']);
    });

    Route::post('/devis/ai', [DevisController::class, 'generateDevisFromAI']);

});


