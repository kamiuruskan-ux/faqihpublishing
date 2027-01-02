<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('books') && !Schema::hasColumn('books', 'manuscript_path')) {
            Schema::table('books', function (Blueprint $table) {
                $table->string('manuscript_path', 500)->nullable()->after('cover_image');
            });
        }
        if (Schema::hasTable('social_posts') && !Schema::hasColumn('social_posts', 'carousel_quotes')) {
            Schema::table('social_posts', function (Blueprint $table) {
                $table->json('carousel_quotes')->nullable()->after('carousel_status');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('books') && Schema::hasColumn('books', 'manuscript_path')) {
            Schema::table('books', function (Blueprint $table) {
                $table->dropColumn('manuscript_path');
            });
        }
        if (Schema::hasTable('social_posts') && Schema::hasColumn('social_posts', 'carousel_quotes')) {
            Schema::table('social_posts', function (Blueprint $table) {
                $table->dropColumn('carousel_quotes');
            });
        }
    }
};
