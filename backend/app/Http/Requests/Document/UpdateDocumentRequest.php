<?php

namespace App\Http\Requests\Document;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && ($this->user()->isAdmin() || $this->user()->isDepartmentHead());
    }

    public function rules(): array
    {
        $documentId = $this->route('document') ? (is_object($this->route('document')) ? $this->route('document')->id : $this->route('document')) : null;

        return [
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'document_number' => [
                'sometimes',
                'required',
                'string',
                Rule::unique('documents', 'document_number')->ignore($documentId),
            ],
            'category_id' => 'sometimes|required|exists:document_categories,id',
            'department_id' => 'sometimes|required|exists:departments,id',
            'division_id' => 'nullable|exists:divisions,id',
            'classification' => 'sometimes|required|in:public,internal,confidential,secret',
            'file' => 'nullable|file|max:20480',
            'tags' => 'nullable',
            'keywords' => 'nullable',
            'archive_date' => 'nullable|date',
            'expiry_date' => 'nullable|date',
            'retention_period' => 'nullable|integer',
            'status' => 'sometimes|required|in:active,archived,disposed',
        ];
    }
}
