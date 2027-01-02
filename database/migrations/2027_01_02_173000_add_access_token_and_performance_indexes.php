<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('book_orders') && !Schema::hasColumn('book_orders', 'access_token')) {
            Schema::table('book_orders', function (Blueprint $table) {
                $table->string('access_token', 64)->nullable()->after('invoice_number')->index();
            });
        }

        // Performance indexes untuk tabel dengan pertumbuhan data tinggi
        if (Schema::hasTable('manuscript_projects')) {
            Schema::table('manuscript_projects', function (Blueprint $table) {
                $table->index('status', 'mp_status_idx');
                $table->index('author_email', 'mp_author_email_idx');
            });
        }
        if (Schema::hasTable('social_posts')) {
            Schema::table('social_posts', function (Blueprint $table) {
                $table->index(['status', 'scheduled_at'], 'sp_status_scheduled_idx');
            });
        }
        if (Schema::hasTable('book_orders')) {
            Schema::table('book_orders', function (Blueprint $table) {
                $table->index('payment_status', 'bo_payment_status_idx');
            });
        }
        if (Schema::hasTable('royalty_records')) {
            Schema::table('royalty_records', function (Blueprint $table) {
                $table->index('payout_status', 'rr_payout_status_idx');
            });
        }
        if (Schema::hasTable('production_jobs')) {
            Schema::table('production_jobs', function (Blueprint $table) {
                $table->index(['status', 'job_type'], 'pj_status_type_idx');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('book_orders') && Schema::hasColumn('book_orders', 'access_token')) {
            Schema::table('book_orders', function (Blueprint $table) {
                $table->dropColumn('access_token');
            });
        }
        if (Schema::hasTable('manuscript_projects')) {
            Schema::table('manuscript_projects', function (Blueprint $table) {
                $table->dropIndex('mp_status_idx');
                $table->dropIndex('mp_author_email_idx');
            });
        }
        if (Schema::hasTable('social_posts')) {
            Schema::table('social_posts', function (Blueprint $table) {
                $table->dropIndex('sp_status_scheduled_idx');
            });
        }
        if (Schema::hasTable('book_orders')) {
            Schema::table('book_orders', function (Blueprint $table) {
                $table->dropIndex('bo_payment_status_idx');
            });
        }
        if (Schema::hasTable('royalty_records')) {
            Schema::table('royalty_records', function (Blueprint $table) {
                $table->dropIndex('rr_payout_status_idx');
            });
        }
        if (Schema::hasTable('production_jobs')) {
            Schema::table('production_jobs', function (Blueprint $table) {
                $table->dropIndex('pj_status_type_idx');
            });
        }
    }
};
