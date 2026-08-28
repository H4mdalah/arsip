<?php

namespace App\Http\Requests\Division;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDivisionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->isAdmin();
    }

    public function rules(): array
    {
        $divisionId = $this->route('division') ? (is_object($this->route('division')) ? $this->route('division')->id : $this->route('division')) : null;

        return [
            'department_id' => 'sometimes|required|exists:departments,id',
            'name' => 'sometimes|required|string|max:255',
            'code' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('divisions', 'code')->ignore($divisionId),
            ],
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ];
    }
}
