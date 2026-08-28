<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Division;
use App\Models\DocumentCategory;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create 3 Departments under DPDU Holding PTPN III (Persero)
        $deptPbj = Department::create([
            'name' => 'Bagian Pengadaan Barang & Jasa',
            'code' => 'PBJ',
            'description' => 'Pengelolaan tender, lelang, e-procurement, dan kontrak pengadaan barang/jasa Holding PTPN III (Persero)',
        ]);

        $deptUmum = Department::create([
            'name' => 'Bagian Umum & Protokoler',
            'code' => 'UMUM',
            'description' => 'Pengelolaan tata usaha persuratan, kearsipan kantor pusat, keprotokolan, dan kerumahtanggaan Holding PTPN III',
        ]);

        $deptAset = Department::create([
            'name' => 'Bagian Manajemen Aset & Logistik',
            'code' => 'ASET',
            'description' => 'Pengendalian inventaris aset korporasi, logistik perkebunan, dan digitalisasi sistem kearsipan pengadaan',
        ]);

        // 2. Create 6 Divisions (2 per Department)
        $divPpk = Division::create([
            'department_id' => $deptPbj->id,
            'name' => 'Divisi Pengadaan Pabrik & Kebun',
            'code' => 'DIV-PPK',
            'description' => 'Pengadaan mesin pabrik kelapa sawit/karet, pupuk, bibit unggul, dan alat berat operasional kebun',
            'is_active' => true,
        ]);

        $divPsj = Division::create([
            'department_id' => $deptPbj->id,
            'name' => 'Divisi Pengadaan Sarana & Jasa Umum',
            'code' => 'DIV-PSJ',
            'description' => 'Pengadaan jasa konsultan, jasa konstruksi fasilitas perkantoran, dan lisensi teknologi',
            'is_active' => true,
        ]);

        $divTu = Division::create([
            'department_id' => $deptUmum->id,
            'name' => 'Divisi Tata Usaha & Kearsipan Pusat',
            'code' => 'DIV-TUK',
            'description' => 'Pencatatan persuratan dinas, tata naskah korporasi, dan sentral arsip inaktif Holding PTPN III',
            'is_active' => true,
        ]);

        $divRtp = Division::create([
            'department_id' => $deptUmum->id,
            'name' => 'Divisi Rumah Tangga & Sarpras',
            'code' => 'DIV-RTS',
            'description' => 'Pengelolaan gedung kantor pusat, armada operasional, dan perlengkapan kerja kantor',
            'is_active' => true,
        ]);

        $divMap = Division::create([
            'department_id' => $deptAset->id,
            'name' => 'Divisi Manajemen Aset & Pergudangan',
            'code' => 'DIV-MAP',
            'description' => 'Inventarisasi aset tetap, pencatatan BMN/aset perseroan, dan sirkulasi gudang sentral',
            'is_active' => true,
        ]);

        $divTip = Division::create([
            'department_id' => $deptAset->id,
            'name' => 'Divisi TI & Sistem Informasi Pengadaan',
            'code' => 'DIV-TIP',
            'description' => 'Pemeliharaan server e-procurement, keamanan data kearsipan digital, dan integrasi SAP PTPN III',
            'is_active' => true,
        ]);

        // 3. Document Categories tailored for DPDU Holding PTPN III
        $catSurat = DocumentCategory::create(['name' => 'Surat Kedinasan & Notadinas', 'description' => 'Surat resmi internal dan eksternal korporasi']);
        DocumentCategory::create(['name' => 'Surat Masuk Eksternal', 'description' => 'Surat masuk dari kementerian/BUMN/mitra', 'parent_id' => $catSurat->id]);
        DocumentCategory::create(['name' => 'Surat Keluar Holding', 'description' => 'Surat resmi terbitan DPDU PTPN III', 'parent_id' => $catSurat->id]);
        DocumentCategory::create(['name' => 'Kontrak & SPK Pengadaan', 'description' => 'Surat Perjanjian Kerja & Kontrak pengadaan vendor']);
        DocumentCategory::create(['name' => 'Berita Acara Serah Terima (BAST)', 'description' => 'BAST serah terima pekerjaan dan barang modal']);
        DocumentCategory::create(['name' => 'Surat Keputusan (SK) Direksi', 'description' => 'Keputusan Direksi Holding PTPN III']);
        DocumentCategory::create(['name' => 'Dokumen Lelang & Tender', 'description' => 'RKS, evaluasi lelang, dan penetapan pemenang']);
        DocumentCategory::create(['name' => 'Laporan Kinerja & Realisasi', 'description' => 'Laporan realisasi belanja CAPEX/OPEX DPDU']);
        DocumentCategory::create(['name' => 'SOP & Pedoman Pengadaan', 'description' => 'Petunjuk teknis pengadaan dan tata laksana']);
        DocumentCategory::create(['name' => 'Risalah & Notulen Rapat', 'description' => 'Notulen rapat komite pengadaan dan manajemen']);

        // 4. Create Users (Admin, Department Heads, Staff)
        // Admins (3)
        User::create([
            'name' => 'Administrator Kearsipan DPDU',
            'email' => 'admin@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'department_id' => $deptUmum->id,
            'division_id' => $divTu->id,
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Admin Sistem IT DPDU',
            'email' => 'admin2@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'department_id' => $deptAset->id,
            'division_id' => $divTip->id,
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Admin Pengadaan Holding',
            'email' => 'admin3@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'department_id' => $deptPbj->id,
            'division_id' => $divPpk->id,
            'is_active' => true,
        ]);

        // Department Heads (3)
        User::create([
            'name' => 'Kepala Bagian Pengadaan PBJ',
            'email' => 'kepala.pbj@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'department_head',
            'department_id' => $deptPbj->id,
            'division_id' => $divPpk->id,
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Kepala Bagian Umum & Protokoler',
            'email' => 'kepala.umum@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'department_head',
            'department_id' => $deptUmum->id,
            'division_id' => $divTu->id,
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Kepala Bagian Manajemen Aset',
            'email' => 'kepala.aset@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'department_head',
            'department_id' => $deptAset->id,
            'division_id' => $divMap->id,
            'is_active' => true,
        ]);

        // Staff (3)
        User::create([
            'name' => 'Staff Officer Pengadaan Barang',
            'email' => 'staff.pbj@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'staff',
            'department_id' => $deptPbj->id,
            'division_id' => $divPpk->id,
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Staff Arsiparis Kantor Pusat',
            'email' => 'staff.umum@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'staff',
            'department_id' => $deptUmum->id,
            'division_id' => $divTu->id,
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Staff Logistik & Pergudangan',
            'email' => 'staff.aset@arsip.go.id',
            'password' => Hash::make('password'),
            'role' => 'staff',
            'department_id' => $deptAset->id,
            'division_id' => $divMap->id,
            'is_active' => true,
        ]);

        // Catatan: Dokumen dan Peminjaman dikosongkan agar pengguna dapat mengunggah berkas arsip asli secara mandiri.
    }
}
