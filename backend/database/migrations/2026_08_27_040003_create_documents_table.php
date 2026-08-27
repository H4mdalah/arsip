<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('document_number')->unique();
            $table->foreignId('category_id')->constrained('document_categories');
            $table->foreignId('department_id')->constrained();
            $table->enum('classification', ['public', 'internal', 'confidential', 'secret'])->default('internal');
            $table->string('file_path')->nullable();
            $table->string('file_name')->nullable();
            $table->string('file_type')->nullable();
            $table->unsignedBigInteger('file_size')->nullable();
            $table->integer('version')->default(1);
            $table->json('tags')->nullable();
            $table->json('keywords')->nullable();
            $table->date('expiry_date')->nullable();
            $table->integer('retention_period')->nullable()->comment('in days');
            $table->enum('status', ['active', 'archived', 'disposed'])->default('active');
            $table->foreignId('created_by')->constrained('users');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'category_id']);
            $table->index(['department_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
