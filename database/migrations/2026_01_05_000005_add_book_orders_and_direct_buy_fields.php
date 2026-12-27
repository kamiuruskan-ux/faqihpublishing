<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('books', function (Blueprint $table) {
            if (!Schema::hasColumn('books', 'direct_buy_available')) {
                $table->boolean('direct_buy_available')->default(true)->after('google_play_url');
            }
        });

        if (!Schema::hasTable('book_orders')) {
            Schema::create('book_orders', function (Blueprint $table) {
                $table->id();
                $table->string('invoice_number')->unique();
                $table->foreignId('book_id')->nullable()->constrained('books')->nullOnDelete();
                $table->string('book_title');
                $table->unsignedInteger('quantity')->default(1);
                $table->unsignedInteger('unit_price')->default(0);
                $table->unsignedInteger('subtotal')->default(0);
                $table->unsignedInteger('shipping_cost')->default(0);
                $table->unsignedInteger('total_amount')->default(0);
                $table->string('courier')->default('JNE Reguler');
                $table->string('customer_name');
                $table->string('customer_email')->nullable();
                $table->string('customer_phone');
                $table->text('shipping_address');
                $table->string('city')->nullable();
                $table->string('postal_code')->nullable();
                $table->string('payment_method')->default('Transfer Bank BCA');
                $table->string('payment_status')->default('Pending');
                $table->string('receipt_path')->nullable();
                $table->text('notes')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('book_orders');
    }
};
