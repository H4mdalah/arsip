<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('document_borrowings', function (Blueprint $table) {
            $table->foreignId('borrower_division_id')->nullable()->after('borrower_department')->constrained('divisions')->nullOnDelete();
            $table->string('proof_file_path')->nullable()->after('return_notes');
            $table->string('proof_file_name')->nullable()->after('proof_file_path');
        });
    }

    public function down(): void
    {
        Schema::table('document_borrowings', function (Blueprint $table) {
            $table->dropForeign(['borrower_division_id']);
            $table->dropColumn(['borrower_division_id', 'proof_file_path', 'proof_file_name']);
        });
    }
};
