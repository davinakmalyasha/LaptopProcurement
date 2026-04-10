<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('budget_allocations', function (Blueprint $table) {
            $table->id();
            $table->string('department', 100);
            $table->year('fiscal_year');
            $table->decimal('total_budget', 15, 2);
            $table->decimal('used_budget', 15, 2)->default(0.00);
            $table->timestamps();

            $table->unique(['department', 'fiscal_year']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('budget_allocations');
    }
};
