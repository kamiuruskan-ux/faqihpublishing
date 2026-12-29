<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'bank_account_details')) {
                $table->string('bank_account_details', 250)->nullable()->after('address');
            }
        });

        Schema::table('manuscript_projects', function (Blueprint $table) {
            if (!Schema::hasColumn('manuscript_projects', 'publishing_fee_verified_at')) {
                $table->timestamp('publishing_fee_verified_at')->nullable()->after('publishing_fee_note');
            }
            if (!Schema::hasColumn('manuscript_projects', 'publishing_fee_rejection_reason')) {
                $table->text('publishing_fee_rejection_reason')->nullable()->after('publishing_fee_verified_at');
            }
            if (!Schema::hasColumn('manuscript_projects', 'author_print_order_paid_at')) {
                $table->timestamp('author_print_order_paid_at')->nullable()->after('author_print_order_address');
            }
            if (!Schema::hasColumn('manuscript_projects', 'author_print_order_rejection_reason')) {
                $table->text('author_print_order_rejection_reason')->nullable()->after('author_print_order_paid_at');
            }
        });

        Schema::table('manual_invoices', function (Blueprint $table) {
            if (!Schema::hasColumn('manual_invoices', 'project_id')) {
                $table->foreignId('project_id')->nullable()->after('id')->constrained('manuscript_projects')->nullOnDelete();
            }
            if (!Schema::hasColumn('manual_invoices', 'user_id')) {
                $table->foreignId('user_id')->nullable()->after('project_id')->constrained('users')->nullOnDelete();
            }
            if (!Schema::hasColumn('manual_invoices', 'paid_at')) {
                $table->timestamp('paid_at')->nullable()->after('payment_status');
            }
        });

        Schema::table('books', function (Blueprint $table) {
            if (!Schema::hasColumn('books', 'project_id')) {
                $table->foreignId('project_id')->nullable()->after('id')->constrained('manuscript_projects')->nullOnDelete();
            }
            if (!Schema::hasColumn('books', 'user_id')) {
                $table->foreignId('user_id')->nullable()->after('project_id')->constrained('users')->nullOnDelete();
            }
        });

        Schema::table('royalty_records', function (Blueprint $table) {
            if (!Schema::hasColumn('royalty_records', 'book_order_id')) {
                $table->foreignId('book_order_id')->nullable()->after('project_id')->constrained('book_orders')->nullOnDelete();
            }
        });

        Schema::table('project_messages', function (Blueprint $table) {
            if (!Schema::hasColumn('project_messages', 'read_by_admin_at')) {
                $table->timestamp('read_by_admin_at')->nullable()->after('message');
            }
            if (!Schema::hasColumn('project_messages', 'read_by_author_at')) {
                $table->timestamp('read_by_author_at')->nullable()->after('read_by_admin_at');
            }
        });

        if (!Schema::hasTable('author_print_orders')) {
            Schema::create('author_print_orders', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')->constrained('manuscript_projects')->cascadeOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('order_number')->unique();
                $table->unsignedInteger('copies');
                $table->unsignedInteger('unit_price');
                $table->unsignedInteger('total_amount');
                $table->text('shipping_address')->nullable();
                $table->string('status')->default('PendingPayment'); // PendingPayment | PendingVerification | Paid | Printing | Shipped | Rejected
                $table->string('receipt_path')->nullable();
                $table->text('rejection_reason')->nullable();
                $table->string('tracking_resi')->nullable();
                $table->timestamp('paid_at')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('author_print_orders');

        Schema::table('project_messages', function (Blueprint $table) {
            foreach (['read_by_admin_at', 'read_by_author_at'] as $col) {
                if (Schema::hasColumn('project_messages', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::table('royalty_records', function (Blueprint $table) {
            if (Schema::hasColumn('royalty_records', 'book_order_id')) {
                $table->dropConstrainedForeignId('book_order_id');
            }
        });

        Schema::table('books', function (Blueprint $table) {
            if (Schema::hasColumn('books', 'user_id')) {
                $table->dropConstrainedForeignId('user_id');
            }
            if (Schema::hasColumn('books', 'project_id')) {
                $table->dropConstrainedForeignId('project_id');
            }
        });

        Schema::table('manual_invoices', function (Blueprint $table) {
            if (Schema::hasColumn('manual_invoices', 'paid_at')) {
                $table->dropColumn('paid_at');
            }
            if (Schema::hasColumn('manual_invoices', 'user_id')) {
                $table->dropConstrainedForeignId('user_id');
            }
            if (Schema::hasColumn('manual_invoices', 'project_id')) {
                $table->dropConstrainedForeignId('project_id');
            }
        });

        Schema::table('manuscript_projects', function (Blueprint $table) {
            foreach ([
                'publishing_fee_verified_at',
                'publishing_fee_rejection_reason',
                'author_print_order_paid_at',
                'author_print_order_rejection_reason',
            ] as $col) {
                if (Schema::hasColumn('manuscript_projects', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'bank_account_details')) {
                $table->dropColumn('bank_account_details');
            }
        });
    }
};
