<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('social_posts')) {
            Schema::table('social_posts', function (Blueprint $table) {
                $table->unsignedBigInteger('project_id')->nullable()->change();
                if (!Schema::hasColumn('social_posts', 'content_type')) {
                    $table->string('content_type', 30)->default('project')->after('project_id'); // project | daily | holiday
                }
                if (!Schema::hasColumn('social_posts', 'title')) {
                    $table->string('title', 200)->nullable()->after('content_type');
                }
                if (!Schema::hasColumn('social_posts', 'pillar')) {
                    $table->string('pillar', 80)->nullable()->after('title');
                }
                if (!Schema::hasColumn('social_posts', 'scheduled_date')) {
                    $table->date('scheduled_date')->nullable()->after('pillar');
                }
                if (!Schema::hasColumn('social_posts', 'approved_by')) {
                    $table->string('approved_by', 120)->nullable()->after('created_by');
                }
                if (!Schema::hasColumn('social_posts', 'approved_at')) {
                    $table->timestamp('approved_at')->nullable()->after('approved_by');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('social_posts')) {
            Schema::table('social_posts', function (Blueprint $table) {
                foreach (['content_type', 'title', 'pillar', 'scheduled_date', 'approved_by', 'approved_at'] as $col) {
                    if (Schema::hasColumn('social_posts', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};
