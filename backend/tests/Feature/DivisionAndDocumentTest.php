<?php

namespace Tests\Feature;

use App\Models\Department;
use App\Models\Division;
use App\Models\DocumentCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DivisionAndDocumentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_admin_can_list_and_create_division(): void
    {
        $dept = Department::first();
        $admin = User::where('role', 'admin')->first();

        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/divisions');
        $response->assertStatus(200);

        $createResponse = $this->postJson('/api/divisions', [
            'department_id' => $dept->id,
            'name' => 'Divisi Pengujian Khusus',
            'code' => 'DIV-TEST-' . uniqid(),
            'description' => 'Divisi untuk automated test',
            'is_active' => true,
        ]);

        $createResponse->assertStatus(201)
            ->assertJsonPath('data.name', 'Divisi Pengujian Khusus');
    }

    public function test_staff_cannot_create_division(): void
    {
        $dept = Department::first();
        $staff = User::where('role', 'staff')->first();

        Sanctum::actingAs($staff);

        $response = $this->postJson('/api/divisions', [
            'department_id' => $dept->id,
            'name' => 'Divisi Unauthorized',
            'code' => 'DIV-UNAUTH',
        ]);

        $response->assertStatus(403);
    }

    public function test_can_create_document_with_division_and_archive_date(): void
    {
        $admin = User::where('role', 'admin')->first();
        $dept = Department::first();
        $div = Division::where('department_id', $dept->id)->first();
        $cat = DocumentCategory::first();

        Sanctum::actingAs($admin);

        $response = $this->postJson('/api/documents', [
            'title' => 'Surat Pengujian Integrasi Arsip',
            'document_number' => 'DOC-TEST-' . uniqid(),
            'category_id' => $cat->id,
            'department_id' => $dept->id,
            'division_id' => $div ? $div->id : null,
            'classification' => 'internal',
            'archive_date' => '2026-08-28',
            'description' => 'Uji coba field divisi dan tanggal arsip',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.title', 'Surat Pengujian Integrasi Arsip');
    }
}
