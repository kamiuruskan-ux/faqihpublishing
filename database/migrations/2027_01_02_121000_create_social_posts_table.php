<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('social_posts')) {
            Schema::create('social_posts', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')->constrained('manuscript_projects')->cascadeOnDelete();
                $table->string('platform', 30)->default('both'); // instagram | facebook | both
                $table->text('caption');
                $table->string('image_kind', 20)->default('photo'); // photo | mockup | front
                $table->string('image_url', 500)->nullable();
                $table->string('status', 30)->default('scheduled'); // scheduled | published | failed
                $table->timestamp('scheduled_at')->nullable();
                $table->timestamp('published_at')->nullable();
                $table->string('ig_post_id', 120)->nullable();
                $table->string('fb_post_id', 120)->nullable();
                $table->text('error_message')->nullable();
                $table->string('created_by', 120)->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('social_posts');
    }
};
