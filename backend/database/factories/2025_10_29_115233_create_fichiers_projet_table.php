<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fichier_projets', function (Blueprint $table) {
            $table->id('id_fichier');
            $table->unsignedBigInteger('id_projet');
            $table->string('nom_fichier');
            $table->string('chemin_fichier');
            $table->integer('taille')->nullable();
            $table->string('type_mime')->nullable();
            $table->timestamp('date_upload')->useCurrent();
            
            $table->foreign('id_projet')->references('id_projet')->on('projets')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fichier_projets');
    }
};