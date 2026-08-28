<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\DivisionController;
use App\Http\Controllers\Api\DocumentBorrowingController;
use App\Http\Controllers\Api\DocumentCategoryController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// Public authentication routes (with throttle)
Route::middleware('throttle:60,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Protected routes (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    // Auth profile
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);

    // Dashboard
    Route::get('/dashboard', [DocumentBorrowingController::class, 'dashboardStats']);

    // Documents - Read
    Route::get('/documents', [DocumentController::class, 'index']);
    Route::get('/documents/{document}', [DocumentController::class, 'show']);
    Route::get('/documents/{document}/versions', [DocumentController::class, 'getVersions']);
    Route::get('/documents/{document}/download', [DocumentController::class, 'download']);

    // Documents - Write (admin, department_head, staff)
    Route::post('/documents', [DocumentController::class, 'store']);
    Route::middleware(['role:admin,department_head'])->group(function () {
        Route::put('/documents/{document}', [DocumentController::class, 'update']);
        Route::delete('/documents/{document}', [DocumentController::class, 'destroy']);
    });

    // Categories
    Route::get('/categories', [DocumentCategoryController::class, 'index']);
    Route::get('/categories/{documentCategory}', [DocumentCategoryController::class, 'show']);

    Route::middleware('role:admin')->group(function () {
        Route::post('/categories', [DocumentCategoryController::class, 'store']);
        Route::put('/categories/{documentCategory}', [DocumentCategoryController::class, 'update']);
        Route::delete('/categories/{documentCategory}', [DocumentCategoryController::class, 'destroy']);
    });

    // Departments
    Route::get('/departments', [DepartmentController::class, 'index']);
    Route::get('/departments/{department}', [DepartmentController::class, 'show']);

    Route::middleware('role:admin')->group(function () {
        Route::post('/departments', [DepartmentController::class, 'store']);
        Route::put('/departments/{department}', [DepartmentController::class, 'update']);
        Route::delete('/departments/{department}', [DepartmentController::class, 'destroy']);
    });

    // Divisions
    Route::get('/divisions', [DivisionController::class, 'index']);
    Route::get('/divisions/{division}', [DivisionController::class, 'show']);

    Route::middleware('role:admin')->group(function () {
        Route::post('/divisions', [DivisionController::class, 'store']);
        Route::put('/divisions/{division}', [DivisionController::class, 'update']);
        Route::delete('/divisions/{division}', [DivisionController::class, 'destroy']);
    });

    // Borrowings
    Route::get('/borrowings', [DocumentBorrowingController::class, 'index']);
    Route::get('/borrowings/overdue', [DocumentBorrowingController::class, 'overdue']);
    Route::get('/borrowings/my', [DocumentBorrowingController::class, 'myBorrowings']);
    Route::post('/borrowings', [DocumentBorrowingController::class, 'store']);
    Route::get('/borrowings/{documentBorrowing}', [DocumentBorrowingController::class, 'show']);
    Route::get('/borrowings/{documentBorrowing}/proof', [DocumentBorrowingController::class, 'streamProof']);
    Route::put('/borrowings/{documentBorrowing}/return', [DocumentBorrowingController::class, 'returnDocument']);

    // Users - Admin only
    Route::middleware('role:admin')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::get('/users/{user}', [UserController::class, 'show']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
    });
});
