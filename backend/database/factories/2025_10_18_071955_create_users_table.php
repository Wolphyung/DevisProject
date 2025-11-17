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
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('first_name'); // Prénom (requis)
            $table->string('last_name'); // Nom (requis)
            $table->string('email')->unique(); // Email (requis)
            $table->string('company_name')->nullable(); // Nom de l'entreprise (optionnel)
            $table->timestamp('email_verified_at')->nullable(); // Vérification email
            $table->string('password'); // Mot de passe (requis)
            $table->rememberToken(); // Token pour "se souvenir de moi"
            $table->timestamps(); // created_at et updated_at
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};