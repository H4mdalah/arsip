<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Document\StoreDocumentRequest;
use App\Http\Requests\Document\UpdateDocumentRequest;
use App\Http\Resources\DocumentResource;
use App\Models\Document;
use App\Models\DocumentVersion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Document::with(['category', 'department', 'division', 'creator', 'currentBorrower'])
            ->withCount('activeBorrowings');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('document_number', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('department_id')) {
            $query->where('department_id', $request->department_id);
        }

        if ($request->filled('division_id')) {
            $query->where('division_id', $request->division_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('classification')) {
            $query->where('classification', $request->classification);
        }

        if ($request->filled('archive_date_from')) {
            $query->whereDate('archive_date', '>=', $request->archive_date_from);
        }

        if ($request->filled('archive_date_to')) {
            $query->whereDate('archive_date', '<=', $request->archive_date_to);
        }

        $perPage = $request->input('per_page', 10);
        $documents = $query->latest('id')->paginate($perPage);

        return DocumentResource::collection($documents);
    }

    public function store(StoreDocumentRequest $request): JsonResponse
    {
        $validated = $request->validated();

        if (empty($validated['archive_date'])) {
            $validated['archive_date'] = now()->toDateString();
        }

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
                'changes_notes' => 'Unggahan berkas awal',
                'created_by' => $request->user()->id,
            ]);
        }

        $document->load(['category', 'department', 'division', 'creator']);

        return response()->json([
            'message' => 'Dokumen berhasil diarsipkan',
            'data' => new DocumentResource($document),
        ], 201);
    }

    public function show(Document $document): JsonResponse
    {
        $document->load([
            'category',
            'department',
            'division',
            'creator',
            'versions.creator',
            'borrowings.borrower',
            'borrowings.borrowerDivision',
        ]);

        return response()->json([
            'data' => new DocumentResource($document),
        ]);
    }

    public function update(UpdateDocumentRequest $request, Document $document): JsonResponse
    {
        $validated = $request->validated();

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $path = $file->store('documents', 'public');

            $newVersion = $document->version + 1;
            $validated['file_path'] = $path;
            $validated['file_name'] = $file->getClientOriginalName();
            $validated['file_type'] = $file->getMimeType();
            $validated['file_size'] = $file->getSize();
            $validated['version'] = $newVersion;

            DocumentVersion::create([
                'document_id' => $document->id,
                'version' => $newVersion,
                'file_path' => $path,
                'file_name' => $file->getClientOriginalName(),
                'file_size' => $file->getSize(),
                'changes_notes' => $request->input('changes_notes', 'Pembaruan berkas dokumen'),
                'created_by' => $request->user()->id,
            ]);
        }

        $document->update($validated);
        $document->load(['category', 'department', 'division', 'creator']);

        return response()->json([
            'message' => 'Dokumen berhasil diperbarui',
            'data' => new DocumentResource($document),
        ]);
    }

    public function destroy(Document $document): JsonResponse
    {
        if ($document->activeBorrowings()->exists()) {
            return response()->json([
                'message' => 'Tidak dapat menghapus dokumen yang sedang dipinjam',
            ], 422);
        }

        if ($document->file_path) {
            Storage::disk('public')->delete($document->file_path);
        }

        $document->delete();

        return response()->json([
            'message' => 'Dokumen berhasil dihapus',
        ]);
    }

    public function download(Document $document)
    {
        if (!$document->file_path || !Storage::disk('public')->exists($document->file_path)) {
            return response()->json(['message' => 'Berkas tidak ditemukan'], 404);
        }

        $filePath = Storage::disk('public')->path($document->file_path);

        return response()->download($filePath, $document->file_name);
    }

    public function getVersions(Document $document): JsonResponse
    {
        $versions = $document->versions()->with('creator')->orderByDesc('version')->get();
        return response()->json(['data' => $versions]);
    }
}
