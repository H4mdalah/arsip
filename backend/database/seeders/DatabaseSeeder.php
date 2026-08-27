<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\DocumentCategory;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create departments
        $deptUmum = Department::create(['name' => 'Bagian Umum', 'code' => 'UMUM', 'description' => 'Departemen Umum dan Administrasi']);
        $deptKeuangan = Department::create(['name' => 'Bagian Keuangan', 'code' => 'KEU', 'description' => 'Departemen Keuangan']);
        $deptSdm = Department::create(['name' => 'Bagian SDM', 'code' => 'SDM', 'description' => 'Departemen Sumber Daya Manusia']);
        $deptIt = Department::create(['name' => 'Bagian IT', 'code' => 'IT', 'description' => 'Departemen Teknologi Informasi']);

        // Create document categories
        $catSurat = DocumentCategory::create(['name' => 'Surat', 'description' => 'Surat masuk dan keluar']);
        $catSuratMasuk = DocumentCategory::create(['name' => 'Surat Masuk', 'description' => 'Surat yang diterima', 'parent_id' => $catSurat->id]);
        $catSuratKeluar = DocumentCategory::create(['name' => 'Surat Keluar', 'description' => 'Surat yang dikirim', 'parent_id' => $catSurat->id]);
        $catKeputusan = DocumentCategory::create(['name' => 'Keputusan', 'description' => 'Surat keputusan']);
        $catPerjanjian = DocumentCategory::create(['name' => 'Perjanjian', 'description' => 'Dokumen perjanjian/kontrak']);
        $catLaporan = DocumentCategory::create(['name' => 'Laporan', 'description' => 'Laporan kegiatan dan evaluasi']);
        $catSp = DocumentCategory::create(['name' => 'Surat Perintah', 'description' => 'Surat perintah tugas']);
        $catSk = DocumentCategory::create(['name' => 'Surat Keputusan', 'description' => 'SK pegawai dan organisasi']);
        $catKwitansi = DocumentCategory::create(['name' => 'Kwitansi', 'description' => 'Bukti pembayaran']);
        $catMemo = DocumentCategory::create(['name' => 'Memo', 'description' => 'Memo dinas']);

        // Create admin user
        User::create([
            'name' => 'Administrator',
            'email' => 'admin@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'department_id' => $deptIt->id,
            'is_active' => true,
        ]);

        // Create department heads
        User::create([
            'name' => 'Kepala Umum',
            'email' => 'kepala.umum@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'department_head',
            'department_id' => $deptUmum->id,
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Kepala Keuangan',
            'email' => 'kepala.keuangan@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'department_head',
            'department_id' => $deptKeuangan->id,
            'is_active' => true,
        ]);

        // Create staff
        User::create([
            'name' => 'Staff Umum',
            'email' => 'staff.umum@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'staff',
            'department_id' => $deptUmum->id,
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Staff Keuangan',
            'email' => 'staff.keuangan@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'staff',
            'department_id' => $deptKeuangan->id,
            'is_active' => true,
        ]);
    }
}
