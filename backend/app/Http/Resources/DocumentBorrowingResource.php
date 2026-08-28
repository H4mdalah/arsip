<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DocumentBorrowingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'document_id' => $this->document_id,
            'borrower_id' => $this->borrower_id,
            'borrower_name' => $this->borrower_name,
            'borrower_department' => $this->borrower_department,
            'borrower_division_id' => $this->borrower_division_id,
            'purpose' => $this->purpose,
            'borrowed_date' => $this->borrowed_date?->format('Y-m-d'),
            'due_date' => $this->due_date?->format('Y-m-d'),
            'returned_date' => $this->returned_date?->format('Y-m-d'),
            'status' => $this->status,
            'condition_notes' => $this->condition_notes,
            'return_notes' => $this->return_notes,
            'proof_file_path' => $this->proof_file_path,
            'proof_file_name' => $this->proof_file_name,
            'proof_file_url' => $this->proof_file_url,
            'is_overdue' => $this->isOverdue(),
            'document' => new DocumentResource($this->whenLoaded('document')),
            'borrower' => new UserResource($this->whenLoaded('borrower')),
            'borrower_division' => new DivisionResource($this->whenLoaded('borrowerDivision')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
