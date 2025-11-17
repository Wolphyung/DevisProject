<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('devis', function (Blueprint $table) {
            $table->id('id_devis');
            $table->foreignId('id_projet')->constrained('projets')->onDelete('cascade');
            $table->string('numero_devis')->unique();
            $table->decimal('montant_total', 15, 2);
            $table->string('devise', 10)->default('MGA');
            $table->integer('jours_validite')->default(30);
            $table->enum('statut', ['brouillon', 'valide', 'envoye'])->default('brouillon');
            $table->string('chemin_fichier_excel')->nullable();
            $table->timestamp('date_generation')->useCurrent();

            // Champs fusionnés de l’ancien élément devis
            $table->text('description')->nullable();
            $table->integer('quantite')->default(1);
            $table->decimal('prix_unitaire', 10, 2)->default(0.00);
            $table->decimal('prix_total', 15, 2)->storedAs('quantite * prix_unitaire');
            $table->string('categorie', 100)->nullable();
        });
    }

    public function down(): void {
        Schema::dropIfExists('devis');
    }
};
