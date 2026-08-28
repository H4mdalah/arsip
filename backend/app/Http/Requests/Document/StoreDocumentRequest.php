<?php

namespace App\Http\Requests\Document;

use Illuminate\Foundation\Http\FormRequest;

class StoreDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && ($this->user()->isAdmin() || $this->user()->isDepartmentHead() || $this->user()->isStaff());
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'document_number' => 'required|string|unique:documents,document_number',
            'category_id' => 'required|exists:document_categories,id',
            'department_id' => 'required|exists:departments,id',
            'division_id' => 'nullable|exists:divisions,id',
            'classification' => 'required|in:public,internal,confidential,secret',
            'file' => 'nullable|file|max:20480', // 20MB
            'tags' => 'nullable',
            'keywords' => 'nullable',
            'archive_date' => 'nullable|date',
            'expiry_date' => 'nullable|date',
            'retention_period' => 'nullable|integer',
        ];
    }
}
