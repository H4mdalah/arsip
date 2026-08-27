<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DocumentCategory;
use Illuminate\Http\Request;

class DocumentCategoryController extends Controller
{
    public function index()
    {
        $categories = DocumentCategory::with(['parent', 'children', 'documents'])
            ->withCount('documents')
            ->get();

        return response()->json($categories);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'parent_id' => 'nullable|exists:document_categories,id',
        ]);

        $category = DocumentCategory::create($validated);

        return response()->json($category, 201);
    }

    public function show(DocumentCategory $documentCategory)
    {
        $documentCategory->load(['parent', 'children', 'documents' => function ($query) {
            $query->with(['category', 'department', 'creator']);
        }])->loadCount('documents');

        return response()->json($documentCategory);
    }

    public function update(Request $request, DocumentCategory $documentCategory)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'parent_id' => 'nullable|exists:document_categories,id',
        ]);

        $documentCategory->update($validated);

        return response()->json($documentCategory);
    }

    public function destroy(DocumentCategory $documentCategory)
    {
        if ($documentCategory->documents()->exists() || $documentCategory->children()->exists()) {
            return response()->json(['message' => 'Cannot delete category with documents or subcategories'], 422);
        }

        $documentCategory->delete();

        return response()->json(['message' => 'Category deleted']);
    }
}
