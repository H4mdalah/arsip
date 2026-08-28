<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Division\StoreDivisionRequest;
use App\Http\Requests\Division\UpdateDivisionRequest;
use App\Http\Resources\DivisionResource;
use App\Models\Division;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DivisionController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Division::with('department')->withCount(['documents', 'users']);

        if ($request->filled('department_id')) {
            $query->where('department_id', $request->department_id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->has('is_active')) {
            $query->where('is_active', filter_var($request->is_active, FILTER_VALIDATE_BOOLEAN));
        }

        $perPage = $request->input('per_page', 10);
        
        if ($request->boolean('all')) {
            return DivisionResource::collection($query->orderBy('name')->get());
        }

        $divisions = $query->orderBy('name')->paginate($perPage);

        return DivisionResource::collection($divisions);
    }

    public function store(StoreDivisionRequest $request): JsonResponse
    {
        $division = Division::create($request->validated());
        $division->load('department');

        return response()->json([
            'message' => 'Divisi berhasil ditambahkan',
            'data' => new DivisionResource($division),
        ], 201);
    }

    public function show(Division $division): JsonResponse
    {
        $division->load('department')->loadCount(['documents', 'users']);

        return response()->json([
            'data' => new DivisionResource($division),
        ]);
    }

    public function update(UpdateDivisionRequest $request, Division $division): JsonResponse
    {
        $division->update($request->validated());
        $division->load('department')->loadCount(['documents', 'users']);

        return response()->json([
            'message' => 'Divisi berhasil diperbarui',
            'data' => new DivisionResource($division),
        ]);
    }

    public function destroy(Division $division): JsonResponse
    {
        if ($division->documents()->count() > 0) {
            return response()->json([
                'message' => 'Tidak dapat menghapus divisi karena masih memiliki dokumen terkait.',
            ], 422);
        }

        if ($division->users()->count() > 0) {
            return response()->json([
                'message' => 'Tidak dapat menghapus divisi karena masih memiliki pengguna terkait.',
            ], 422);
        }

        $division->delete();

        return response()->json([
            'message' => 'Divisi berhasil dihapus',
        ]);
    }
}
