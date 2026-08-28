'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { 
  ArrowLeft, Download, Edit2, User, Calendar, Tag, 
  Shield, FileText, Building2, Layers, CheckCircle2, Clock, 
  AlertCircle, History, FileCheck 
} from 'lucide-react';
import { toast } from 'sonner';

interface DocumentDetail {
  id: number;
  title: string;
  description: string;
  document_number: string;
  category?: { id: number; name: string };
  department?: { id: number; name: string; code: string };
  division?: { id: number; name: string; code: string | null };
  classification: string;
  archive_date?: string | null;
  file_path: string | null;
  file_name: string | null;
  file_type: string | null;
  file_size: number | null;
  version: number;
  tags: string[] | null;
  keywords: string[] | null;
  expiry_date: string | null;
  retention_period: number | null;
  status: string;
  is_available_for_borrow: boolean;
  created_at: string;
  creator?: { id: number; name: string };
  versions?: Array<{
    id: number;
    version: number;
    file_name: string;
    file_size: number;
    changes_notes: string;
    created_at: string;
    creator?: { name: string };
  }>;
  borrowings?: Array<{
    id: number;
    borrower?: { name: string };
    borrower_name: string;
    borrower_department?: string;
    borrower_division?: { name: string };
    purpose: string;
    borrowed_date: string;
    due_date: string;
    returned_date: string | null;
    status: string;
    condition_notes?: string;
  }>;
}

export default function DocumentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAdmin, isDepartmentHead } = useAuth();
  const [doc, setDoc] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDoc = async () => {
    try {
      const res = await api.get(`/documents/${params.id}`);
      setDoc(res.data.data || res.data);
    } catch {
      toast.error('Dokumen tidak ditemukan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoc();
  }, [params.id]);

  const handleDownload = async () => {
    if (!doc?.id) return;
    try {
      const res = await api.get(`/documents/${doc.id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = window.document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.file_name || `${doc.document_number}.pdf`);
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Berkas berhasil diunduh');
    } catch {
      toast.error('Berkas tidak tersedia di penyimpanan server');
    }
  };

  if (loading) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-64" />
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="p-12 text-center max-w-lg mx-auto">
        <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto mb-3">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h3 className="font-bold text-slate-900 dark:text-slate-100">Dokumen tidak ditemukan</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Arsip yang Anda cari mungkin telah dihapus atau dipindahkan.
        </p>
        <Link 
          href="/documents" 
          className="inline-block mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold"
        >
          Kembali ke Daftar Dokumen
        </Link>
      </div>
    );
  }

  const classificationConfig: Record<string, { label: string; bg: string }> = {
    public: { label: 'Publik (Terbuka)', bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/50' },
    internal: { label: 'Internal Holding PTPN III', bg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200/50' },
    confidential: { label: 'Konfidensial / Rahasia', bg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/50' },
    secret: { label: 'Sangat Rahasia', bg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200/50' },
  };

  const classConf = classificationConfig[doc.classification] || {
    label: doc.classification,
    bg: 'bg-slate-100 text-slate-700',
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.back()} 
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 transition cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50">
                {doc.document_number}
              </span>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${classConf.bg}`}>
                {classConf.label}
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tracking-tight">
              {doc.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {doc.file_path && (
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-600/20 transition cursor-pointer"
            >
              <Download className="h-4 w-4" /> Unduh Berkas
            </button>
          )}

          {doc.is_available_for_borrow && (
            <Link
              href={`/borrowings/create?document_id=${doc.id}`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-emerald-600/20 transition cursor-pointer"
            >
              <FileCheck className="h-4 w-4" /> Pinjam Dokumen
            </Link>
          )}

          {(isAdmin || isDepartmentHead) && (
            <Link
              href={`/documents/${doc.id}/edit`}
              className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-semibold transition"
            >
              <Edit2 className="h-4 w-4" /> Edit
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Rincian Metadata */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <FileText className="h-4 w-4 text-indigo-500" /> Informasi Lengkap Arsip
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-0.5">Departemen Pemilik</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  {doc.department?.name || '-'}
                </span>
              </div>

              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-0.5">Divisi Terkait</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-indigo-500" />
                  {doc.division?.name || 'Seluruh Bagian'}
                </span>
              </div>

              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-0.5">Kategori Dokumen</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Tag className="h-4 w-4 text-emerald-500" />
                  {doc.category?.name || '-'}
                </span>
              </div>

              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-0.5">Tanggal Diarsipkan</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-amber-500" />
                  {doc.archive_date || '-'}
                </span>
              </div>

              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-0.5">Status Fisik & Ketersediaan</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {doc.is_available_for_borrow ? (
                    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" /> Siap Dipinjam
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
                      <Clock className="h-3 w-3" /> Sedang Dipinjam
                    </span>
                  )}
                </span>
              </div>

              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-0.5">Perekam Dokumen (Operator)</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <User className="h-4 w-4 text-slate-400" />
                  {doc.creator?.name || 'Sistem DPDU'}
                </span>
              </div>
            </div>

            {doc.description && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Deskripsi & Catatan</span>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
                  {doc.description}
                </p>
              </div>
            )}

            {/* Tags & Keywords */}
            {(doc.tags?.length || doc.keywords?.length) ? (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
                {doc.tags?.map((t, i) => (
                  <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-medium">
                    #{t}
                  </span>
                ))}
                {doc.keywords?.map((k, i) => (
                  <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-medium">
                    {k}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* Riwayat Peminjaman */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <History className="h-4 w-4 text-amber-500" /> Riwayat Transaksi Peminjaman Dokumen
            </h2>

            {(!doc.borrowings || doc.borrowings.length === 0) ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-6">
                Belum ada catatan transaksi peminjaman pada dokumen ini.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {doc.borrowings.map((b) => (
                  <div key={b.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{b.borrower_name}</p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                        Divisi: {b.borrower_division?.name || b.borrower_department || '-'} • Keperluan: {b.purpose}
                      </p>
                      <p className="text-slate-400 dark:text-slate-500 mt-1 text-[11px]">
                        Tgl Pinjam: {b.borrowed_date} | Jatuh Tempo: {b.due_date}
                      </p>
                    </div>
                    <div>
                      <span className={`px-2.5 py-1 rounded-full font-semibold ${
                        b.status === 'borrowed' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' :
                        b.status === 'returned' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400' :
                        'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}>
                        {b.status === 'borrowed' ? 'Sedang Dipinjam' : b.status === 'returned' ? 'Dikembalikan' : 'Jatuh Tempo'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          {/* File summary */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Berkas Lampiran
            </h3>
            {doc.file_name ? (
              <div className="space-y-2">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700 flex items-center gap-3">
                  <FileText className="h-8 w-8 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{doc.file_name}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">
                      {doc.file_size ? `${(doc.file_size / 1024 / 1024).toFixed(2)} MB` : '-'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleDownload}
                  className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" /> Unduh Dokumen Asli
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                Dokumen fisik tercatat tanpa lampiran digital.
              </p>
            )}
          </div>

          {/* Version history */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Riwayat Versi Arsip
            </h3>
            <div className="space-y-2">
              {doc.versions?.map((v) => (
                <div key={v.id} className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
                    <span>Versi {v.version}</span>
                    <span className="text-[10px] text-slate-400 font-normal">{v.created_at?.substring(0, 10)}</span>
                  </div>
                  {v.changes_notes && (
                    <p className="text-slate-500 dark:text-slate-400 mt-1 text-[11px]">{v.changes_notes}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
