<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('publishing_packages', function (Blueprint $table) {
            $table->boolean('allows_cover_revision')->default(false)->after('popular');
            $table->unsignedInteger('max_cover_revisions')->default(0)->after('allows_cover_revision');
            $table->unsignedInteger('cover_options_count')->default(3)->after('max_cover_revisions');
        });

        Schema::table('cover_proposals', function (Blueprint $table) {
            $table->string('mockup_photo_path')->nullable()->after('mockup_path');
        });

        Schema::table('manuscript_projects', function (Blueprint $table) {
            $table->string('external_firebase_id')->nullable()->index()->after('slug');
            $table->string('editor_assigned')->nullable()->after('notes');
            $table->string('designer_assigned')->nullable()->after('editor_assigned');
            $table->string('vendor_name')->nullable()->after('designer_assigned');
            $table->date('current_stage_deadline')->nullable()->after('vendor_name');
            $table->json('stage_deadlines')->nullable()->after('current_stage_deadline');

            // Pembayaran Paket & Order Cetak Eksemplar Penulis
            $table->unsignedInteger('publishing_fee_amount')->default(0)->after('stage_deadlines');
            $table->string('publishing_fee_status')->default('Unpaid')->after('publishing_fee_amount');
            $table->string('publishing_fee_receipt_path')->nullable()->after('publishing_fee_status');
            $table->text('publishing_fee_note')->nullable()->after('publishing_fee_receipt_path');

            $table->unsignedInteger('author_print_price_per_copy')->default(25000)->after('publishing_fee_note');
            $table->unsignedInteger('author_print_order_copies')->default(0)->after('author_print_price_per_copy');
            $table->unsignedInteger('author_print_order_total')->default(0)->after('author_print_order_copies');
            $table->string('author_print_order_status')->default('None')->after('author_print_order_total');
            $table->string('author_print_order_receipt_path')->nullable()->after('author_print_order_status');
            $table->string('tracking_resi')->nullable()->after('author_print_order_receipt_path');

            // Distribusi & Permintaan Revisi Cover Penulis (diproses oleh Admin)
            $table->string('shopee_link')->nullable()->after('tracking_resi');
            $table->string('tokopedia_link')->nullable()->after('shopee_link');
            $table->string('statement_signed_path')->nullable()->after('tokopedia_link');
            $table->unsignedInteger('cover_revisions_used')->default(0)->after('statement_signed_path');
            $table->string('pending_revision_base')->nullable()->after('cover_revisions_used');
            $table->text('pending_revision_notes')->nullable()->after('pending_revision_base');
        });

        Schema::create('project_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('manuscript_projects')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('sender_role')->default('author'); // author | admin
            $table->string('sender_name');
            $table->text('message');
            $table->timestamps();
        });

        Schema::create('royalty_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->nullable()->constrained('manuscript_projects')->nullOnDelete();
            $table->string('external_firebase_id')->nullable()->index();
            $table->string('book_title');
            $table->string('author_name');
            $table->string('author_email')->nullable();
            $table->string('channel')->default('Shopee');
            $table->unsignedInteger('copies_sold')->default(1);
            $table->unsignedInteger('unit_price')->default(75000);
            $table->unsignedInteger('gross_revenue')->default(0);
            $table->unsignedInteger('author_royalty_amount')->default(0);
            $table->unsignedInteger('publisher_net_profit')->default(0);
            $table->string('payout_status')->default('Pending'); // Pending | Paid
            $table->date('payout_date')->nullable();
            $table->string('bank_account_details')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->longText('value')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
        Schema::dropIfExists('royalty_records');
        Schema::dropIfExists('project_messages');
        Schema::table('manuscript_projects', function (Blueprint $table) {
            $table->dropColumn([
                'external_firebase_id', 'editor_assigned', 'designer_assigned', 'vendor_name',
                'current_stage_deadline', 'stage_deadlines', 'publishing_fee_amount',
                'publishing_fee_status', 'publishing_fee_receipt_path', 'publishing_fee_note',
                'author_print_price_per_copy', 'author_print_order_copies', 'author_print_order_total',
                'author_print_order_status', 'author_print_order_receipt_path', 'tracking_resi',
                'shopee_link', 'tokopedia_link', 'statement_signed_path', 'cover_revisions_used',
                'pending_revision_base', 'pending_revision_notes',
            ]);
        });
        Schema::table('cover_proposals', function (Blueprint $table) {
            $table->dropColumn('mockup_photo_path');
        });
        Schema::table('publishing_packages', function (Blueprint $table) {
            $table->dropColumn(['allows_cover_revision', 'max_cover_revisions', 'cover_options_count']);
        });
    }
};
