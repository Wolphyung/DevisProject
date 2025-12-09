<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('administrateurs', function (Blueprint $table) {
            $table->id('id_admin');
            $table->foreignId('id_user')->constrained('users')->onDelete('cascade');
            $table->text('permissions')->nullable();
            $table->timestamp('date_creation')->useCurrent();
        });
    }

    public function down(): void {
        Schema::dropIfExists('administrateurs');
    }
};
