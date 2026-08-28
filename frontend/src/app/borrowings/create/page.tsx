'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ArrowLeft, Loader2, FileText, User, Building2, 
  Layers, Calendar, UploadCloud, CheckCircle2, Image as ImageIcon 
} from 'lucide-react';
import { toast } from 'sonner';

interface Document {
  id: number;
  title: string;
  document_number: string;
  is_available_for_borrow?: boolean;
}

interface Division {
  id: number;
  name: string;
  code: string | null;
  department?: { name: string };
}

export default function CreateBorrowingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialDocId = searchParams.get('document_id') || '';
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);

  const today = new Date().toISOString().split('T')[0];
  const defaultDueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [form, setForm] = useState({
    document_id: initialDocId,
    borrower_name: user?.name || '',
    borrower_department: user?.department?.name || '',
    borrower_division_id: user?.division_id?.toString() || '',
    purpose: '',
    borrowed_date: today,
    due_date: defaultDueDate,
    condition_notes: 'Berkas dokumen fisik dalam kondisi lengkap dan baik',
  });

  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get('/documents?per_page=100&status=active'),
      api.get('/divisions?all=true'),
    ])
      .then(([docRes, divRes]) => {
        const allDocs = docRes.data.data || [];
        setDocuments(allDocs.filter((d: Document) => d.is_available_for_borrow !== false));
        setDivisions(divRes.data.data || divRes.data || []);
      })
      .catch(() => {
        toast.error('Gagal memuat data dokumen dan divisi');
      });
  }, []);

  useEffect(() => {
    if (user && !form.borrower_name) {
      setForm((prev) => ({
        ...prev,
        borrower_name: user.name,
        borrower_department: user.department?.name || '',
        borrower_division_id: user.division_id?.toString() || '',
      }));
    }
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setProofFile(file);

    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setProofPreview(url);
    } else {
      setProofPreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        formData.append(key, value);
      }
    });

    if (proofFile) {
      formData.append('proof_file', proofFile);
    }

    try {
      await api.post('/borrowings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Peminjaman arsip dokumen berhasil dicatat');
      router.push('/borrowings');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
      const msg = error.response?.data?.message || Object.values(error.response?.data?.errors || {}).flat().join(', ');
      toast.error(msg || 'Gagal mengajukan peminjaman dokumen');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition";
  const labelClass = "block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5";

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => router.back()} 
          className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 transition cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Pencatatan Peminjaman Arsip
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Formulir serah terima dan peminjaman dokumen fisik DPDU beserta bukti foto/tanda terima
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Dokumen yang Dipinjam */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <FileText className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              1. Pilih Dokumen yang Dipinjam
            </h2>
          </div>

          <div>
            <label className={labelClass}>Dokumen Arsip *</label>
            <select
              required
              value={form.document_id}
              onChange={(e) => setForm({ ...form, document_id: e.target.value })}
              className={inputClass}
            >
              <option value="">-- Pilih Dokumen yang Tersedia --</option>
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.document_number} — {d.title}
                </option>
              ))}
            </select>
            {documents.length === 0 && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1.5">
                Tidak ada dokumen aktif yang siap dipinjam saat ini.
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>Keperluan Peminjaman *</label>
            <textarea
              required
              rows={3}
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              placeholder="Contoh: Rujukan rapat koordinasi komite anggaran triwulan II..."
              className={inputClass}
            />
          </div>
        </div>

        {/* Section 2: Identitas Peminjam & Divisi */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <User className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              2. Data Pegawai & Unit Peminjam
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Nama Peminjam *</label>
              <input
                type="text"
                required
                value={form.borrower_name}
                onChange={(e) => setForm({ ...form, borrower_name: e.target.value })}
                placeholder="Nama lengkap pegawai peminjam"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Divisi Peminjam *</label>
              <select
                value={form.borrower_division_id}
                onChange={(e) => setForm({ ...form, borrower_division_id: e.target.value })}
                className={inputClass}
              >
                <option value="">-- Pilih Divisi Peminjam --</option>
                {divisions.map((div) => (
                  <option key={div.id} value={div.id}>
                    {div.name} {div.code ? `(${div.code})` : ''} {div.department?.name ? `- ${div.department.name}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Waktu & Bukti Serah Terima */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-1.5 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-lg">
              <Calendar className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              3. Jadwal & Dokumentasi Bukti Penyerahan
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Tanggal Peminjaman / Pengambilan *</label>
              <input
                type="date"
                required
                value={form.borrowed_date}
                onChange={(e) => setForm({ ...form, borrowed_date: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Estimasi Tanggal Pengembalian (Jatuh Tempo) *</label>
              <input
                type="date"
                required
                min={form.borrowed_date}
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Catatan Kondisi Fisik Dokumen</label>
              <input
                type="text"
                value={form.condition_notes}
                onChange={(e) => setForm({ ...form, condition_notes: e.target.value })}
                className={inputClass}
                placeholder="Contoh: Berkas asli bertanda tangan, kondisi rapi"
              />
            </div>

            {/* Bukti Pengambilan Upload */}
            <div className="md:col-span-2">
              <label className={labelClass}>
                Dokumentasi Bukti Fisik / Foto Saat Diambil / Berita Acara (JPG, PNG, PDF Maks 5MB)
              </label>
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 text-center hover:border-indigo-500 transition-colors bg-slate-50/50 dark:bg-slate-800/40">
                <UploadCloud className="h-9 w-9 text-slate-400 mx-auto mb-2" />
                <input
                  type="file"
                  id="proof-upload"
                  accept="image/jpeg,image/png,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="proof-upload"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 cursor-pointer shadow-xs"
                >
                  Pilih Bukti Foto / Berkas PDF
                </label>
                {proofFile && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                      <CheckCircle2 className="h-4 w-4" /> {proofFile.name} ({(proofFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                    {proofPreview && (
                      <div className="mt-2 inline-block rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 max-h-40">
                        <img src={proofPreview} alt="Preview Bukti" className="h-32 w-auto object-cover" />
                      </div>
                    )}
                  </div>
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
            disabled={loading || documents.length === 0} 
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-600/20 disabled:opacity-50 transition cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Proses Peminjaman Dokumen
          </button>
        </div>
      </form>
    </div>
  );
}
