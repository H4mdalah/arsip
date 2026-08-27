<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\DocumentVersion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    public function index(Request $request)
    {
        $query = Document::with(['category', 'department', 'creator', 'currentBorrower'])
            ->withCount('activeBorrowings');

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('document_number', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->has('department_id')) {
            $query->where('department_id', $request->department_id);
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('classification')) {
            $query->where('classification', $request->classification);
        }

        $documents = $query->latest()->paginate($request->get('per_page', 15));

        return response()->json($documents);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'document_number' => 'required|string|unique:documents',
            'category_id' => 'required|exists:document_categories,id',
            'department_id' => 'required|exists:departments,id',
            'classification' => 'in:public,internal,confidential,secret',
            'file' => 'nullable|file|max:10240',
            'tags' => 'nullable|array',
            'keywords' => 'nullable|array',
            'expiry_date' => 'nullable|date',
            'retention_period' => 'nullable|integer|min:1',
        ]);

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $path = $file->store('documents', 'public');
            $validated['file_path'] = $path;
            $validated['file_name'] = $file->getClientOriginalName();
            $validated['file_type'] = $file->getMimeType();
            $validated['file_size'] = $file->getSize();
        }

        $validated['created_by'] = $request->user()->id;

        $document = Document::create($validated);

        if ($document->file_path) {
            DocumentVersion::create([
                'document_id' => $document->id,
                'version' => 1,
                'file_path' => $document->file_path,
                'file_name' => $document->file_name,
                'file_size' => $document->file_size,
                'changes_notes' => 'Initial upload',
                'created_by' => $request->user()->id,
            ]);
        }

        return response()->json($document->load(['category', 'department', 'creator']), 201);
    }

    public function show(Document $document)
    {
        $document->load(['category', 'department', 'creator', 'versions' => function ($query) {
            $query->with('creator')->orderByDesc('version');
        }, 'borrowings' => function ($query) {
            $query->with('borrower')->orderByDesc('borrowed_date');
        }]);

        return response()->json($document);
    }

    public function update(Request $request, Document $document)
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'category_id' => 'sometimes|exists:document_categories,id',
            'department_id' => 'sometimes|exists:departments,id',
            'classification' => 'in:public,internal,confidential,secret',
            'tags' => 'nullable|array',
            'keywords' => 'nullable|array',
            'expiry_date' => 'nullable|date',
            'retention_period' => 'nullable|integer|min:1',
            'status' => 'in:active,archived,disposed',
        ]);

        $document->update($validated);

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $path = $file->store('documents', 'public');

            $newVersion = $document->version + 1;

            $document->update([
                'file_path' => $path,
                'file_name' => $file->getClientOriginalName(),
                'file_type' => $file->getMimeType(),
                'file_size' => $file->getSize(),
                'version' => $newVersion,
            ]);

            DocumentVersion::create([
                'document_id' => $document->id,
                'version' => $newVersion,
                'file_path' => $path,
                'file_name' => $file->getClientOriginalName(),
                'file_size' => $file->getSize(),
                'changes_notes' => $request->get('changes_notes', 'File updated'),
                'created_by' => $request->user()->id,
            ]);
        }

        return response()->json($document->load(['category', 'department', 'creator']));
    }

    public function destroy(Document $document)
    {
        if ($document->activeBorrowings()->exists()) {
            return response()->json(['message' => 'Cannot delete document that is currently borrowed'], 422);
        }

        if ($document->file_path) {
            Storage::disk('public')->delete($document->file_path);
        }

        $document->delete();

        return response()->json(['message' => 'Document deleted']);
    }

    public function download(Document $document)
    {
        if (!$document->file_path || !Storage::disk('public')->exists($document->file_path)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        return Storage::disk('public')->download($document->file_path, $document->file_name);
    }

    public function getVersions(Document $document)
    {
        $versions = $document->versions()->with('creator')->orderByDesc('version')->get();
        return response()->json($versions);
    }
}
