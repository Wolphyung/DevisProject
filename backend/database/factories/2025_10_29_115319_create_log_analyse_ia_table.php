<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('log_analyse_ia', function (Blueprint $table) {
            $table->id('id_log');
            $table->foreignId('id_projet')->constrained('projets')->onDelete('cascade');
            $table->longText('prompt_texte')->nullable();
            $table->longText('reponse_IA')->nullable();
            $table->integer('jetons_utilises')->nullable();
            $table->decimal('duree_analyse', 8, 2)->nullable();
            $table->timestamp('date_analyse')->useCurrent();
        });
    }

    public function down(): void {
        Schema::dropIfExists('log_analyse_ia');
    }
};
