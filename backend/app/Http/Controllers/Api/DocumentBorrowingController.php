<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\DocumentBorrowing;
use Illuminate\Http\Request;

class DocumentBorrowingController extends Controller
{
    public function index(Request $request)
    {
        $query = DocumentBorrowing::with(['document', 'borrower']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('document_id')) {
            $query->where('document_id', $request->document_id);
        }

        if ($request->has('borrower_id')) {
            $query->where('borrower_id', $request->borrower_id);
        }

        if ($request->user()->isStaff()) {
            $query->where('borrower_id', $request->user()->id);
        }

        $borrowings = $query->orderByDesc('borrowed_date')->paginate($request->get('per_page', 15));

        return response()->json($borrowings);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'document_id' => 'required|exists:documents,id',
            'purpose' => 'required|string',
            'borrowed_date' => 'required|date',
            'due_date' => 'required|date|after:borrowed_date',
            'condition_notes' => 'nullable|string',
        ]);

        $document = Document::find($validated['document_id']);

        if (!$document->isAvailableForBorrow()) {
            return response()->json(['message' => 'Document is currently borrowed or not available'], 422);
        }

        $validated['borrower_id'] = $request->user()->id;
        $validated['borrower_name'] = $request->user()->name;
        $validated['borrower_department'] = $request->user()->department->name ?? null;
        $validated['status'] = 'borrowed';

        $borrowing = DocumentBorrowing::create($validated);

        return response()->json($borrowing->load(['document', 'borrower']), 201);
    }

    public function show(DocumentBorrowing $documentBorrowing)
    {
        $documentBorrowing->load(['document', 'borrower']);

        return response()->json($documentBorrowing);
    }

    public function returnDocument(Request $request, DocumentBorrowing $documentBorrowing)
    {
        if ($documentBorrowing->status === 'returned') {
            return response()->json(['message' => 'Document already returned'], 422);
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

        return response()->json($documentBorrowing->load(['document', 'borrower']));
    }

    public function overdue()
    {
        DocumentBorrowing::where('status', 'borrowed')
            ->where('due_date', '<', now()->toDateString())
            ->update(['status' => 'overdue']);

        $overdue = DocumentBorrowing::with(['document', 'borrower'])
            ->where('status', 'overdue')
            ->get();

        return response()->json($overdue);
    }

    public function myBorrowings(Request $request)
    {
        $borrowings = DocumentBorrowing::with(['document'])
            ->where('borrower_id', $request->user()->id)
            ->orderByDesc('borrowed_date')
            ->paginate($request->get('per_page', 15));

        return response()->json($borrowings);
    }

    public function dashboardStats(Request $request)
    {
        $user = $request->user();

        $stats = [
            'total_documents' => Document::count(),
            'active_documents' => Document::where('status', 'active')->count(),
            'archived_documents' => Document::where('status', 'archived')->count(),
            'total_borrowings' => DocumentBorrowing::where('status', 'borrowed')->count(),
            'overdue_borrowings' => DocumentBorrowing::where('status', 'overdue')->count(),
        ];

        if ($user->isAdmin()) {
            $stats['total_users'] = \App\Models\User::count();
            $stats['total_departments'] = \App\Models\Department::count();
            $stats['total_categories'] = \App\Models\DocumentCategory::count();
        }

        if ($user->department_id) {
            $stats['department_documents'] = Document::where('department_id', $user->department_id)->count();
            $stats['department_borrowings'] = DocumentBorrowing::whereHas('document', function ($q) use ($user) {
                $q->where('department_id', $user->department_id);
            })->where('status', 'borrowed')->count();
        }

        $recentDocuments = Document::with(['category', 'department', 'creator'])
            ->latest()
            ->take(5)
            ->get();

        $recentBorrowings = DocumentBorrowing::with(['document', 'borrower'])
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'stats' => $stats,
            'recent_documents' => $recentDocuments,
            'recent_borrowings' => $recentBorrowings,
        ]);
    }
}
