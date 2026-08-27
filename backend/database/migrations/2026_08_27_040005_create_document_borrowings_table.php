<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('document_borrowings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('document_id')->constrained();
            $table->foreignId('borrower_id')->constrained('users');
            $table->string('borrower_name');
            $table->string('borrower_department')->nullable();
            $table->text('purpose');
            $table->date('borrowed_date');
            $table->date('due_date');
            $table->date('returned_date')->nullable();
            $table->enum('status', ['borrowed', 'returned', 'overdue'])->default('borrowed');
            $table->text('condition_notes')->nullable();
            $table->text('return_notes')->nullable();
            $table->timestamps();

            $table->index(['status', 'due_date']);
            $table->index(['document_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('document_borrowings');
    }
};
