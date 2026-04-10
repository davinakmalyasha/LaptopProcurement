<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('procurement_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('requester_id')->constrained('users')->restrictOnDelete();
            $table->string('laptop_brand', 50);
            $table->string('laptop_model', 100);
            $table->string('processor', 50);
            $table->smallInteger('ram_gb')->unsigned();
            $table->smallInteger('storage_gb')->unsigned();
            $table->text('purpose');
            $table->enum('urgency', ['low', 'medium', 'high', 'critical'])->default('medium');
            $table->text('notes')->nullable();
            $table->enum('status', [
                'draft', 'submitted', 'manager_approved', 'manager_rejected',
                'finance_approved', 'finance_rejected', 'po_created',
                'ordered', 'delivered', 'completed', 'cancelled',
            ])->default('draft');
            $table->string('cost_center', 50)->nullable();
            $table->decimal('estimated_cost', 12, 2)->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index('status');
            $table->index('requester_id');
            $table->index('urgency');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('procurement_requests');
    }
};
