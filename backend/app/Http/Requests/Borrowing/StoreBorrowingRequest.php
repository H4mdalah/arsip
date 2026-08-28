<?php

namespace App\Http\Requests\Borrowing;

use Illuminate\Foundation\Http\FormRequest;

class StoreBorrowingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'document_id' => 'required|exists:documents,id',
            'borrower_name' => 'required|string|max:255',
            'borrower_department' => 'nullable|string|max:255',
            'borrower_division_id' => 'nullable|exists:divisions,id',
            'purpose' => 'required|string',
            'borrowed_date' => 'required|date',
            'due_date' => 'required|date|after_or_equal:borrowed_date',
            'condition_notes' => 'nullable|string',
            'proof_file' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:5120', // 5MB max
        ];
    }
}
