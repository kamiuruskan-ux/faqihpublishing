<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('social_posts')) {
            Schema::table('social_posts', function (Blueprint $table) {
                if (!Schema::hasColumn('social_posts', 'media_urls')) {
                    $table->json('media_urls')->nullable()->after('image_url');
                }
                if (!Schema::hasColumn('social_posts', 'book_id')) {
                    $table->unsignedBigInteger('book_id')->nullable()->after('project_id');
                }
                if (!Schema::hasColumn('social_posts', 'carousel_style')) {
                    $table->string('carousel_style', 40)->nullable()->after('pillar'); // quotes | takeaways
                }
                if (!Schema::hasColumn('social_posts', 'carousel_status')) {
                    $table->string('carousel_status', 30)->nullable()->after('carousel_style'); // queued_for_design | ready
                }
                if (!Schema::hasColumn('social_posts', 'source_manuscript_path')) {
                    $table->string('source_manuscript_path', 500)->nullable()->after('carousel_status');
                }
                if (!Schema::hasColumn('social_posts', 'source_cover_path')) {
                    $table->string('source_cover_path', 500)->nullable()->after('source_manuscript_path');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('social_posts')) {
            Schema::table('social_posts', function (Blueprint $table) {
                foreach (['media_urls', 'book_id', 'carousel_style', 'carousel_status', 'source_manuscript_path', 'source_cover_path'] as $col) {
                    if (Schema::hasColumn('social_posts', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};
