<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            
            // Clé étrangère vers la table users
            $table->foreignId('user_id')
                  ->constrained('users')
                  ->onDelete('cascade')
                  ->onUpdate('cascade');
            
            // Informations de base du projet
            $table->string('title');
            $table->text('description')->nullable();
            
            // Statut du projet avec valeur par défaut
            $table->enum('status', [
                'brouillon', 
                'en_cours', 
                'termine', 
                'annule'
            ])->default('brouillon');
            
            // Dates
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            
            // Budget et prix
            $table->decimal('estimated_budget', 10, 2)->nullable();
            $table->decimal('prix', 10, 2)->nullable();
            
            // Gestion des fichiers (stockage des noms de fichiers)
            $table->json('fichiers')->nullable()->comment('Liste des fichiers associés au projet');
            
            // Timestamps
            $table->timestamps();
            
            // Index pour les performances
            $table->index('user_id');
            $table->index('status');
            $table->index('created_at');
        });

        // Table pivot pour les relations many-to-many avec les fichiers (optionnel)
        Schema::create('project_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')
                  ->constrained('projects')
                  ->onDelete('cascade');
            $table->string('file_name');
            $table->string('file_path');
            $table->string('file_type')->nullable();
            $table->integer('file_size')->nullable();
            $table->string('original_name');
            $table->timestamps();
            
            $table->index('project_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_files');
        Schema::dropIfExists('projects');
    }
};