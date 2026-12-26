<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'address')) {
                $table->text('address')->nullable()->after('phone');
            }
        });

        Schema::table('manuscript_projects', function (Blueprint $table) {
            if (!Schema::hasColumn('manuscript_projects', 'project_number')) {
                $table->string('project_number')->nullable()->after('slug');
            }
            if (!Schema::hasColumn('manuscript_projects', 'author_address')) {
                $table->text('author_address')->nullable()->after('author_phone');
            }
            if (!Schema::hasColumn('manuscript_projects', 'author_print_order_address')) {
                $table->text('author_print_order_address')->nullable()->after('author_print_order_receipt_path');
            }
            if (!Schema::hasColumn('manuscript_projects', 'statement_file_path')) {
                $table->string('statement_file_path')->nullable()->after('author_print_order_address');
            }
            if (!Schema::hasColumn('manuscript_projects', 'statement_file_name')) {
                $table->string('statement_file_name')->nullable()->after('statement_file_path');
            }
            if (!Schema::hasColumn('manuscript_projects', 'statement_uploaded_at')) {
                $table->timestamp('statement_uploaded_at')->nullable()->after('statement_file_name');
            }
        });

        Schema::table('books', function (Blueprint $table) {
            if (!Schema::hasColumn('books', 'google_play_url')) {
                $table->string('google_play_url')->nullable()->after('tokopedia_url');
            }
            if (!Schema::hasColumn('books', 'stock_count')) {
                $table->unsignedInteger('stock_count')->default(25)->after('is_new_release');
            }
            if (!Schema::hasColumn('books', 'sold_count')) {
                $table->unsignedInteger('sold_count')->default(0)->after('stock_count');
            }
            if (!Schema::hasColumn('books', 'is_best_seller')) {
                $table->boolean('is_best_seller')->default(false)->after('sold_count');
            }
        });

        if (!Schema::hasTable('manual_invoices')) {
            Schema::create('manual_invoices', function (Blueprint $table) {
                $table->id();
                $table->string('invoice_number')->unique();
                $table->string('invoice_date');
                $table->string('customer_name');
                $table->string('customer_email')->nullable();
                $table->string('customer_phone')->nullable();
                $table->text('customer_address')->nullable();
                $table->string('payment_method')->default('Transfer Bank Resmi Redaksi');
                $table->string('payment_status')->default('PENDING');
                $table->string('payment_type')->default('PUBLISHING_FEE');
                $table->string('book_title')->nullable();
                $table->json('items');
                $table->unsignedInteger('subtotal')->default(0);
                $table->unsignedInteger('discount')->default(0);
                $table->unsignedInteger('total_amount')->default(0);
                $table->text('notes')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('manual_invoices');
    }
};
