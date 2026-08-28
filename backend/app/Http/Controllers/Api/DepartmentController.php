<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DepartmentResource;
use App\Models\Department;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DepartmentController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $departments = Department::with('divisions')->withCount(['users', 'documents'])->get();
        return DepartmentResource::collection($departments);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'code' => 'required|string|max:50|unique:departments,code',
        ]);

        $department = Department::create($validated);
        $department->load('divisions')->loadCount(['users', 'documents']);

        return response()->json([
            'message' => 'Departemen berhasil ditambahkan',
            'data' => new DepartmentResource($department),
        ], 201);
    }

    public function show(Department $department): JsonResponse
    {
        $department->load('divisions')->loadCount(['users', 'documents']);
        return response()->json([
            'data' => new DepartmentResource($department),
        ]);
    }

    public function update(Request $request, Department $department): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'code' => 'sometimes|required|string|max:50|unique:departments,code,' . $department->id,
        ]);

        $department->update($validated);
        $department->load('divisions')->loadCount(['users', 'documents']);

        return response()->json([
            'message' => 'Departemen berhasil diperbarui',
            'data' => new DepartmentResource($department),
        ]);
    }

    public function destroy(Department $department): JsonResponse
    {
        if ($department->users()->exists() || $department->documents()->exists() || $department->divisions()->exists()) {
            return response()->json([
                'message' => 'Tidak dapat menghapus departemen yang masih memiliki divisi, pengguna, atau dokumen.',
            ], 422);
        }

        $department->delete();

        return response()->json(['message' => 'Departemen berhasil dihapus']);
    }
}
