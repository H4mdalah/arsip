<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Borrowing\StoreBorrowingRequest;
use App\Http\Resources\DocumentBorrowingResource;
use App\Models\Department;
use App\Models\Division;
use App\Models\Document;
use App\Models\DocumentBorrowing;
use App\Models\DocumentCategory;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentBorrowingController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = DocumentBorrowing::with(['document.category', 'document.department', 'borrower', 'borrowerDivision']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('document_id')) {
            $query->where('document_id', $request->document_id);
        }

        if ($request->filled('borrower_id')) {
            $query->where('borrower_id', $request->borrower_id);
        }

        if ($request->filled('division_id')) {
            $query->where('borrower_division_id', $request->division_id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('borrower_name', 'like', "%{$search}%")
                  ->orWhere('purpose', 'like', "%{$search}%")
                  ->orWhereHas('document', function ($docQ) use ($search) {
                      $docQ->where('title', 'like', "%{$search}%")
                           ->orWhere('document_number', 'like', "%{$search}%");
                  });
            });
        }

        $perPage = $request->input('per_page', 10);
        $borrowings = $query->orderByDesc('borrowed_date')->paginate($perPage);

        return DocumentBorrowingResource::collection($borrowings);
    }

    public function store(StoreBorrowingRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $document = Document::findOrFail($validated['document_id']);

        if (!$document->isAvailableForBorrow()) {
            return response()->json([
                'message' => 'Dokumen sedang dipinjam atau tidak tersedia untuk dipinjam',
            ], 422);
        }

        if ($request->hasFile('proof_file')) {
            $file = $request->file('proof_file');
            $path = $file->store('proofs', 'public');
            $validated['proof_file_path'] = $path;
            $validated['proof_file_name'] = $file->getClientOriginalName();
        }

        $validated['borrower_id'] = $request->user()->id;
        $validated['status'] = 'borrowed';

        $borrowing = DocumentBorrowing::create($validated);
        $borrowing->load(['document.category', 'borrower', 'borrowerDivision']);

        return response()->json([
            'message' => 'Peminjaman dokumen berhasil diajukan',
            'data' => new DocumentBorrowingResource($borrowing),
        ], 201);
    }

    public function show(DocumentBorrowing $documentBorrowing): JsonResponse
    {
        $documentBorrowing->load(['document.category', 'document.department', 'borrower', 'borrowerDivision']);

        return response()->json([
            'data' => new DocumentBorrowingResource($documentBorrowing),
        ]);
    }

    public function returnDocument(Request $request, DocumentBorrowing $documentBorrowing): JsonResponse
    {
        if ($documentBorrowing->status === 'returned') {
            return response()->json(['message' => 'Dokumen sudah dikembalikan sebelumnya'], 422);
        }

        $validated = $request->validate([
            'condition_notes' => 'nullable|string',
            'return_notes' => 'nullable|string',
        ]);

        $documentBorrowing->update([
            'status' => 'returned',
            'returned_date' => now()->toDateString(),
            'return_notes' => $validated['return_notes'] ?? null,
            'condition_notes' => $validated['condition_notes'] ?? $documentBorrowing->condition_notes,
        ]);

        $documentBorrowing->load(['document.category', 'borrower', 'borrowerDivision']);

        return response()->json([
            'message' => 'Dokumen berhasil dikonfirmasi kembali',
            'data' => new DocumentBorrowingResource($documentBorrowing),
        ]);
    }

    public function overdue(): AnonymousResourceCollection
    {
        DocumentBorrowing::where('status', 'borrowed')
            ->where('due_date', '<', now()->toDateString())
            ->update(['status' => 'overdue']);

        $overdue = DocumentBorrowing::with(['document.category', 'borrower', 'borrowerDivision'])
            ->where('status', 'overdue')
            ->orderByDesc('due_date')
            ->get();

        return DocumentBorrowingResource::collection($overdue);
    }

    public function myBorrowings(Request $request): AnonymousResourceCollection
    {
        $borrowings = DocumentBorrowing::with(['document.category', 'borrowerDivision'])
            ->where('borrower_id', $request->user()->id)
            ->orderByDesc('borrowed_date')
            ->paginate($request->input('per_page', 10));

        return DocumentBorrowingResource::collection($borrowings);
    }

    public function streamProof(DocumentBorrowing $documentBorrowing)
    {
        if (!$documentBorrowing->proof_file_path || !Storage::disk('public')->exists($documentBorrowing->proof_file_path)) {
            return response()->json(['message' => 'Berkas bukti tidak ditemukan'], 404);
        }

        $filePath = Storage::disk('public')->path($documentBorrowing->proof_file_path);

        return response()->file($filePath);
    }

    public function dashboardStats(Request $request): JsonResponse
    {
        $user = $request->user();

        // Update overdue status first
        DocumentBorrowing::where('status', 'borrowed')
            ->where('due_date', '<', now()->toDateString())
            ->update(['status' => 'overdue']);

        $stats = [
            'total_documents' => Document::count(),
            'active_documents' => Document::where('status', 'active')->count(),
            'archived_documents' => Document::where('status', 'archived')->count(),
            'total_borrowings' => DocumentBorrowing::where('status', 'borrowed')->count(),
            'overdue_borrowings' => DocumentBorrowing::where('status', 'overdue')->count(),
            'total_divisions' => Division::count(),
            'total_departments' => Department::count(),
            'total_categories' => DocumentCategory::count(),
            'total_users' => User::count(),
        ];

        if ($user && $user->department_id) {
            $stats['department_documents'] = Document::where('department_id', $user->department_id)->count();
            $stats['department_borrowings'] = DocumentBorrowing::whereHas('document', function ($q) use ($user) {
                $q->where('department_id', $user->department_id);
            })->where('status', 'borrowed')->count();
        }

        $recentDocuments = Document::with(['category', 'department', 'division', 'creator'])
            ->latest('id')
            ->take(5)
            ->get();

        $recentBorrowings = DocumentBorrowing::with(['document.category', 'borrower', 'borrowerDivision'])
            ->latest('id')
            ->take(5)
            ->get();

        return response()->json([
            'stats' => $stats,
            'recent_documents' => \App\Http\Resources\DocumentResource::collection($recentDocuments),
            'recent_borrowings' => DocumentBorrowingResource::collection($recentBorrowings),
        ]);
    }
}
