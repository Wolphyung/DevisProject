<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('projets', function (Blueprint $table) {
            // Ajoutez toutes les colonnes manquantes
            $table->date('start_date')->nullable()->after('statut');
            $table->date('end_date')->nullable()->after('start_date');
            $table->decimal('estimated_budget', 12, 2)->nullable()->after('end_date');
            $table->decimal('prix', 12, 2)->nullable()->after('estimated_budget');
        });
    }

    public function down(): void
    {
        Schema::table('projets', function (Blueprint $table) {
            $table->dropColumn(['start_date', 'end_date', 'estimated_budget', 'prix']);
        });
    }
};