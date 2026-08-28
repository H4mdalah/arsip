'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { 
  ArrowLeft, Loader2, FileText, Calendar, Building2, 
  Layers, Shield, UploadCloud, CheckCircle2 
} from 'lucide-react';
import { toast } from 'sonner';

interface Category {
  id: number;
  name: string;
}

interface Department {
  id: number;
  name: string;
  code: string;
}

interface Division {
  id: number;
  department_id: number;
  name: string;
  code: string | null;
}

export default function CreateDocumentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [filteredDivisions, setFilteredDivisions] = useState<Division[]>([]);

  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    title: '',
    description: '',
    document_number: '',
    category_id: '',
    department_id: '',
    division_id: '',
    classification: 'internal',
    archive_date: today,
    tags: '',
    keywords: '',
    expiry_date: '',
    retention_period: '',
  });

  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get('/departments'),
      api.get('/divisions?all=true'),
    ])
      .then(([catRes, deptRes, divRes]) => {
        setCategories(catRes.data.data || catRes.data || []);
        setDepartments(deptRes.data.data || deptRes.data || []);
        setDivisions(divRes.data.data || divRes.data || []);
      })
      .catch(() => {
        toast.error('Gagal memuat master data kategori/departemen/divisi');
      });
  }, []);

  // Cascading division filter when department changes
  const handleDepartmentChange = (deptId: string) => {
    setForm((prev) => ({ ...prev, department_id: deptId, division_id: '' }));
    if (!deptId) {
      setFilteredDivisions([]);
    } else {
      const filtered = divisions.filter((d) => d.department_id === parseInt(deptId));
      setFilteredDivisions(filtered);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        if (key === 'tags' || key === 'keywords') {
          const arr = value.split(',').map((s: string) => s.trim()).filter(Boolean);
          arr.forEach((item, i) => formData.append(`${key}[${i}]`, item));
        } else {
          formData.append(key, value);
        }
      }
    });

    if (file) {
      formData.append('file', file);
    }

    try {
      await api.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Dokumen berhasil diarsipkan ke dalam sistem');
      router.push('/documents');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
      const msg = error.response?.data?.message || Object.values(error.response?.data?.errors || {}).flat().join(', ');
      toast.error(msg || 'Gagal menyimpan dokumen');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition";
  const labelClass = "block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5";

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      {/* Top bar */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => router.back()} 
          className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 transition cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Perekaman & Entry Dokumen Arsip
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Isi formulir pencatatan arsip DPDU secara akurat beserta relasi divisi dan lampiran berkas
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Informasi Pokok Dokumen */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <FileText className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              1. Informasi Pokok Dokumen
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className={labelClass}>Judul Dokumen *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
                placeholder="Contoh: Surat Keputusan Pembentukan Tim Kearsipan Digital Tahun 2026"
              />
            </div>

            <div>
              <label className={labelClass}>Nomor Dokumen / Surat *</label>
              <input
                type="text"
                required
                value={form.document_number}
                onChange={(e) => setForm({ ...form, document_number: e.target.value })}
                className={`${inputClass} font-mono`}
                placeholder="Contoh: DPDU/DIV-TU/2026/0125"
              />
            </div>

            <div>
              <label className={labelClass}>Kategori Dokumen *</label>
              <select
                required
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className={inputClass}
              >
                <option value="">-- Pilih Kategori --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Ringkasan Isi / Deskripsi Dokumen</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={inputClass}
                placeholder="Uraian singkat mengenai maksud, isi, dan tujuan dokumen..."
              />
            </div>
          </div>
        </div>

        {/* Section 2: Unit Kerja & Klasifikasi (Cascading Department -> Division) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <Building2 className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              2. Unit Kerja Pemilik & Klasifikasi Keamanan
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className={labelClass}>Departemen / Bagian *</label>
              <select
                required
                value={form.department_id}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className={inputClass}
              >
                <option value="">-- Pilih Departemen --</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>
                Divisi Terkait {form.department_id ? '(Sesuai Departemen)' : ''}
              </label>
              <select
                value={form.division_id}
                disabled={!form.department_id}
                onChange={(e) => setForm({ ...form, division_id: e.target.value })}
                className={`${inputClass} disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <option value="">
                  {form.department_id ? '-- Pilih Divisi --' : 'Pilih departemen dulu'}
                </option>
                {filteredDivisions.map((div) => (
                  <option key={div.id} value={div.id}>
                    {div.name} {div.code ? `(${div.code})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Tingkat Klasifikasi *</label>
              <select
                value={form.classification}
                onChange={(e) => setForm({ ...form, classification: e.target.value })}
                className={inputClass}
              >
                <option value="public">Publik (Terbuka)</option>
                <option value="internal">Internal Holding PTPN III</option>
                <option value="confidential">Konfidensial / Rahasia</option>
                <option value="secret">Sangat Rahasia</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Waktu Pengarsipan & Berkas Digital */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-1.5 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-lg">
              <Calendar className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              3. Tanggal Arsip, Retensi & Unggahan Berkas
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className={labelClass}>Tanggal Dokumen Diarsipkan *</label>
              <input
                type="date"
                required
                value={form.archive_date}
                onChange={(e) => setForm({ ...form, archive_date: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Tanggal Kedaluwarsa (Opsional)</label>
              <input
                type="date"
                value={form.expiry_date}
                onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Masa Retensi (Hari)</label>
              <input
                type="number"
                min="1"
                value={form.retention_period}
                onChange={(e) => setForm({ ...form, retention_period: e.target.value })}
                placeholder="Contoh: 1825 (5 tahun)"
                className={inputClass}
              />
            </div>

            <div className="md:col-span-3">
              <label className={labelClass}>Unggah Berkas Fisik / Digital (PDF, Dokumen, Gambar)</label>
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 text-center hover:border-indigo-500 transition-colors bg-slate-50/50 dark:bg-slate-800/40">
                <UploadCloud className="h-10 w-10 text-slate-400 mx-auto mb-2" />
                <input
                  type="file"
                  id="doc-file"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
                />
                <label 
                  htmlFor="doc-file"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 cursor-pointer shadow-xs"
                >
                  Pilih File Dari Komputer
                </label>
                {file ? (
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mt-2 flex items-center justify-center gap-1">
                    <CheckCircle2 className="h-4 w-4" /> Berkas terpilih: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    Mendukung PDF, DOCX, XLSX, JPG, PNG (Maksimal 20 MB)
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button 
            type="button" 
            onClick={() => router.back()} 
            className="px-5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
          >
            Batal
          </button>
          <button 
            type="submit" 
            disabled={loading} 
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-600/20 disabled:opacity-50 transition cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Simpan Dokumen Arsip
          </button>
        </div>
      </form>
    </div>
  );
}
