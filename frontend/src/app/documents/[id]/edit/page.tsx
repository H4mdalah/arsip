'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import { ArrowLeft, Loader2, FileText, Building2, Calendar, UploadCloud, CheckCircle2 } from 'lucide-react';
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

export default function EditDocumentPage() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [filteredDivisions, setFilteredDivisions] = useState<Division[]>([]);

  const [form, setForm] = useState({
    title: '',
    description: '',
    document_number: '',
    category_id: '',
    department_id: '',
    division_id: '',
    classification: 'internal',
    archive_date: '',
    tags: '',
    keywords: '',
    expiry_date: '',
    retention_period: '',
    status: 'active',
    changes_notes: '',
  });
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    Promise.all([
      api.get(`/documents/${params.id}`),
      api.get('/categories'),
      api.get('/departments'),
      api.get('/divisions?all=true'),
    ])
      .then(([docRes, catRes, deptRes, divRes]) => {
        const doc = docRes.data.data || docRes.data;
        const allDivs = divRes.data.data || divRes.data || [];
        setCategories(catRes.data.data || catRes.data || []);
        setDepartments(deptRes.data.data || deptRes.data || []);
        setDivisions(allDivs);

        const deptId = doc.department_id?.toString() || '';
        setForm({
          title: doc.title || '',
          description: doc.description || '',
          document_number: doc.document_number || '',
          category_id: doc.category_id?.toString() || '',
          department_id: deptId,
          division_id: doc.division_id?.toString() || '',
          classification: doc.classification || 'internal',
          archive_date: doc.archive_date || '',
          tags: Array.isArray(doc.tags) ? doc.tags.join(', ') : '',
          keywords: Array.isArray(doc.keywords) ? doc.keywords.join(', ') : '',
          expiry_date: doc.expiry_date || '',
          retention_period: doc.retention_period?.toString() || '',
          status: doc.status || 'active',
          changes_notes: '',
        });

        if (deptId) {
          setFilteredDivisions(allDivs.filter((d: Division) => d.department_id === parseInt(deptId)));
        }
      })
      .catch(() => {
        toast.error('Gagal memuat data dokumen');
      })
      .finally(() => setFetching(false));
  }, [params.id]);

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
    formData.append('_method', 'PUT');

    Object.entries(form).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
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
      await api.post(`/documents/${params.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Dokumen berhasil diperbarui');
      router.push(`/documents/${params.id}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
      const msg = error.response?.data?.message || Object.values(error.response?.data?.errors || {}).flat().join(', ');
      toast.error(msg || 'Gagal mengupdate dokumen');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-4">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-48 animate-pulse" />
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
      </div>
    );
  }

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
            Perbarui Data Dokumen Arsip
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Edit metadata arsip, unit kerja, tanggal arsip, status, atau unggah versi berkas baru
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1 */}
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
              />
            </div>

            <div>
              <label className={labelClass}>Nomor Dokumen</label>
              <input
                type="text"
                disabled
                value={form.document_number}
                className={`${inputClass} font-mono bg-slate-100 dark:bg-slate-800/40 text-slate-500 cursor-not-allowed`}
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

            <div>
              <label className={labelClass}>Status Dokumen *</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClass}
              >
                <option value="active">Aktif (Tersedia)</option>
                <option value="archived">Diarsipkan (Inaktif)</option>
                <option value="disposed">Dimusnahkan</option>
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

            <div className="md:col-span-2">
              <label className={labelClass}>Deskripsi Dokumen</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Section 2 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <Building2 className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              2. Unit Kerja & Tanggal Arsip
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className={labelClass}>Departemen *</label>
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
              <label className={labelClass}>Divisi Terkait</label>
              <select
                value={form.division_id}
                disabled={!form.department_id}
                onChange={(e) => setForm({ ...form, division_id: e.target.value })}
                className={`${inputClass} disabled:opacity-50`}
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
              <label className={labelClass}>Tanggal Arsip Dokumen</label>
              <input
                type="date"
                value={form.archive_date}
                onChange={(e) => setForm({ ...form, archive_date: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Section 3 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-1.5 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-lg">
              <Calendar className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              3. Pembaruan Berkas Dokumen (Opsional)
            </h2>
          </div>

          <div>
            <label className={labelClass}>Unggah File Versi Baru</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className={inputClass}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
            />
          </div>

          {file && (
            <div>
              <label className={labelClass}>Catatan Perubahan Versi Berkas *</label>
              <input
                type="text"
                required
                value={form.changes_notes}
                onChange={(e) => setForm({ ...form, changes_notes: e.target.value })}
                placeholder="Contoh: Revisi lampiran halaman 4 dan penambahan tanda tangan basah"
                className={inputClass}
              />
            </div>
          )}
        </div>

        {/* Actions */}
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
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}
