<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('financial_expenses')) {
            Schema::create('financial_expenses', function (Blueprint $table) {
                $table->id();
                $table->date('expense_date');
                $table->string('category'); // Percetakan, Honor Editor/Desainer, Marketing, Operasional, Server & IT
                $table->string('description');
                $table->unsignedInteger('amount');
                $table->string('reference_number')->nullable();
                $table->string('payment_method')->default('Transfer Bank');
                $table->string('recorded_by')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('financial_expenses');
    }
};
