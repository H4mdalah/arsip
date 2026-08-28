<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DocumentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'document_number' => $this->document_number,
            'category_id' => $this->category_id,
            'department_id' => $this->department_id,
            'division_id' => $this->division_id,
            'classification' => $this->classification,
            'file_path' => $this->file_path,
            'file_name' => $this->file_name,
            'file_type' => $this->file_type,
            'file_size' => $this->file_size,
            'file_url' => $this->file_path ? asset('storage/' . $this->file_path) : null,
            'version' => $this->version,
            'tags' => $this->tags ?? [],
            'keywords' => $this->keywords ?? [],
            'archive_date' => $this->archive_date?->format('Y-m-d'),
            'expiry_date' => $this->expiry_date?->format('Y-m-d'),
            'retention_period' => $this->retention_period,
            'status' => $this->status,
            'is_available_for_borrow' => $this->isAvailableForBorrow(),
            'category' => new DocumentCategoryResource($this->whenLoaded('category')),
            'department' => new DepartmentResource($this->whenLoaded('department')),
            'division' => new DivisionResource($this->whenLoaded('division')),
            'creator' => new UserResource($this->whenLoaded('creator')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
