<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
{
    Schema::create('projets', function (Blueprint $table) {
        $table->id('id_projet');
        $table->foreignId('id_user')->constrained('users');
        $table->string('titre');
        $table->text('description')->nullable();
        // ✅ AJOUTER "brouillon" DANS L'ENUM
        $table->enum('statut', ['en_cours', 'termine', 'annule', 'brouillon'])->default('brouillon');
        $table->date('start_date')->nullable();
        $table->date('end_date')->nullable();
        $table->decimal('estimated_budget', 10, 2)->nullable();
        $table->decimal('prix', 10, 2)->nullable();
        $table->timestamp('date_creation')->useCurrent();
        $table->timestamps();
    });
}

    public function down(): void
    {
        Schema::dropIfExists('projets');
    }
};
