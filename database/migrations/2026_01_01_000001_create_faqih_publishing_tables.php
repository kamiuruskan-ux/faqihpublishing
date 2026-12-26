<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('author')->after('email');
            $table->string('phone')->nullable()->after('role');
        });

        Schema::create('publishing_packages', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('tagline');
            $table->unsignedInteger('price');
            $table->unsignedInteger('original_price')->nullable();
            $table->boolean('popular')->default(false);
            $table->string('target_author');
            $table->unsignedInteger('included_copies')->default(5);
            $table->string('royalty_percentage');
            $table->string('turnaround_time');
            $table->json('features');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('books', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('subtitle')->nullable();
            $table->string('author_name');
            $table->string('author_avatar')->nullable();
            $table->text('author_bio')->nullable();
            $table->string('cover_image');
            $table->string('isbn')->default('Sementara Proses');
            $table->string('publishing_type')->default('ISBN');
            $table->string('book_size')->default('14,8 x 21 cm');
            $table->string('paper_type')->default('Bookpaper Premium 55gr');
            $table->string('cover_type')->default('Softcover Doff');
            $table->unsignedInteger('page_count')->default(150);
            $table->unsignedInteger('publish_year')->default(2026);
            $table->unsignedInteger('price')->default(75000);
            $table->unsignedInteger('discount_price')->nullable();
            $table->string('category')->default('Pengembangan Diri');
            $table->text('synopsis');
            $table->text('sample_chapter_text')->nullable();
            $table->string('shopee_url')->nullable();
            $table->string('tokopedia_url')->nullable();
            $table->string('whatsapp_buy_url')->nullable();
            $table->boolean('is_best_seller')->default(false);
            $table->boolean('is_new_release')->default(true);
            $table->unsignedInteger('stock_count')->default(50);
            $table->timestamps();
        });

        Schema::create('manuscript_projects', function (Blueprint $table) {
            $table->id();
            $table->string('project_number')->unique();
            $table->string('slug')->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('package_id')->nullable()->constrained('publishing_packages')->nullOnDelete();
            $table->string('title');
            $table->string('genre')->default('auto'); // auto | novel | academic
            $table->string('book_size')->default('a5'); // a5 | unesco
            $table->string('author_name');
            $table->string('author_email');
            $table->string('author_phone');
            $table->string('publishing_type')->default('ISBN'); // ISBN | QRCBN
            $table->string('edition')->default('Cetakan Pertama, 2026');
            $table->string('publish_year')->default('2026');
            $table->string('paper_type')->default('bookpaper55');
            $table->unsignedInteger('estimated_pages')->default(150);
            $table->unsignedInteger('actual_pages')->nullable();
            $table->string('kolasi')->nullable();
            $table->string('spine_mm')->nullable();
            $table->string('isbn_code')->nullable();
            $table->string('status')->default('NASKAH_MASUK');
            $table->string('manuscript_docx_path')->nullable();
            $table->string('approved_cover_version')->nullable();
            $table->string('approved_cover_option')->nullable();
            $table->string('approved_cover_front_path')->nullable();
            $table->string('preview_pdf_path')->nullable();
            $table->string('clean_pdf_path')->nullable();
            $table->string('clean_docx_path')->nullable();
            $table->string('fullwrap_cover_path')->nullable();
            $table->string('perpusnas_prelim_pdf')->nullable();
            $table->string('perpusnas_dummy_pdf')->nullable();
            $table->string('perpusnas_surat_docx')->nullable();
            $table->string('perpusnas_metadata_md')->nullable();
            $table->string('perpusnas_audit_md')->nullable();
            $table->string('qc_report_md')->nullable();
            $table->string('proofreading_report_md')->nullable();
            $table->string('qc_verdict')->nullable();
            $table->string('perpusnas_verdict')->nullable();
            $table->longText('ai_last_log')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('author_approved_manuscript_at')->nullable();
            $table->timestamps();
        });

        Schema::create('cover_proposals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('manuscript_projects')->cascadeOnDelete();
            $table->string('version')->default('v1');
            $table->string('option_id'); // option-1, option-2, option-3
            $table->string('design_language')->default('ABSTRAK'); // ABSTRAK | KARAKTER | TIPOGRAFI
            $table->string('name');
            $table->text('mood')->nullable();
            $table->text('prompt')->nullable();
            $table->string('front_path');
            $table->string('mockup_path')->nullable();
            $table->string('art_path')->nullable();
            $table->text('revision_notes')->nullable();
            $table->boolean('is_approved')->default(false);
            $table->timestamps();
        });

        Schema::create('project_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('manuscript_projects')->cascadeOnDelete();
            $table->string('actor')->default('Sistem AI');
            $table->string('action');
            $table->text('message');
            $table->timestamps();
        });

        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('category');
            $table->string('author');
            $table->string('author_role')->nullable();
            $table->string('read_time')->default('5 Menit Baca');
            $table->string('cover_image')->nullable();
            $table->text('excerpt');
            $table->longText('content');
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('articles');
        Schema::dropIfExists('project_logs');
        Schema::dropIfExists('cover_proposals');
        Schema::dropIfExists('manuscript_projects');
        Schema::dropIfExists('books');
        Schema::dropIfExists('publishing_packages');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'phone']);
        });
    }
};
