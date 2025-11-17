<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class UpdateContactsTableAddNewFields extends Migration
{
    public function up()
    {
        Schema::table('contacts', function (Blueprint $table) {
            // Ajoutez les champs manquants
            $table->string('nom')->nullable()->after('id');
            $table->string('prenom')->nullable()->after('nom');
            $table->string('telephone')->nullable()->after('email');
            $table->string('entreprise')->nullable()->after('telephone');
            $table->string('poste')->nullable()->after('entreprise');
            $table->text('adresse')->nullable()->after('poste');
            $table->string('ville')->nullable()->after('adresse');
            $table->string('code_postal')->nullable()->after('ville');
            $table->string('pays')->nullable()->after('code_postal');
            $table->text('notes')->nullable()->after('pays');
            $table->string('source')->nullable()->after('notes');
            $table->string('statut')->default('actif')->after('source');

            // Renommez les anciens champs si nécessaire
            $table->renameColumn('project_title', 'titre_projet');
            $table->renameColumn('project_description', 'description_projet');
        });
    }

    public function down()
    {
        Schema::table('contacts', function (Blueprint $table) {
            // Inverser les changements si nécessaire
            $table->dropColumn(['nom', 'prenom', 'telephone', 'entreprise', 'poste', 'adresse', 'ville', 'code_postal', 'pays', 'notes', 'source', 'statut']);
        });
    }
}
