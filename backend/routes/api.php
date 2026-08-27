<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\DocumentBorrowingController;
use App\Http\Controllers\Api\DocumentCategoryController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);

    // Dashboard
    Route::get('/dashboard', [DocumentBorrowingController::class, 'dashboardStats']);

    // Documents - all authenticated users can view
    Route::get('/documents', [DocumentController::class, 'index']);
    Route::get('/documents/{document}', [DocumentController::class, 'show']);
    Route::get('/documents/{document}/versions', [DocumentController::class, 'getVersions']);
    Route::get('/documents/{document}/download', [DocumentController::class, 'download']);

    // Documents - create/edit (department_head and admin)
    Route::middleware(['role:admin,department_head'])->group(function () {
        Route::post('/documents', [DocumentController::class, 'store']);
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

    // Borrowings
    Route::get('/borrowings', [DocumentBorrowingController::class, 'index']);
    Route::get('/borrowings/overdue', [DocumentBorrowingController::class, 'overdue']);
    Route::get('/borrowings/my', [DocumentBorrowingController::class, 'myBorrowings']);
    Route::post('/borrowings', [DocumentBorrowingController::class, 'store']);
    Route::get('/borrowings/{documentBorrowing}', [DocumentBorrowingController::class, 'show']);
    Route::put('/borrowings/{documentBorrowing}/return', [DocumentBorrowingController::class, 'returnDocument']);

    // Users - admin only
    Route::middleware('role:admin')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::get('/users/{user}', [UserController::class, 'show']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
    });
});
