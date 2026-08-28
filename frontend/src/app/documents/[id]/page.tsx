'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { ArrowLeft, Download, Edit, User, Calendar, Tag, Shield, FileText } from 'lucide-react';
import { format } from 'date-fns';

interface DocumentDetail {
  id: number;
  title: string;
  description: string;
  document_number: string;
  category: { id: number; name: string };
  department: { id: number; name: string };
  classification: string;
  file_path: string;
  file_name: string;
  file_type: string;
  file_size: number;
  version: number;
  tags: string[] | null;
  keywords: string[] | null;
  expiry_date: string | null;
  retention_period: number | null;
  status: string;
  created_at: string;
  creator: { id: number; name: string };
  versions: Array<{
    id: number;
    version: number;
    file_name: string;
    file_size: number;
    changes_notes: string;
    created_at: string;
    creator: { name: string };
  }>;
  borrowings: Array<{
    id: number;
    borrower: { name: string };
    borrower_name: string;
    borrower_department: string;
    purpose: string;
    borrowed_date: string;
    due_date: string;
    returned_date: string | null;
    status: string;
    condition_notes: string;
  }>;
  active_borrowings_count: number;
}

export default function DocumentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAdmin, isDepartmentHead } = useAuth();
  const [document, setDocument] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [borrowModalOpen, setBorrowModalOpen] = useState(false);
  const [borrowForm, setBorrowForm] = useState({
    purpose: '',
    borrowed_date: format(new Date(), 'yyyy-MM-dd'),
    due_date: '',
    condition_notes: '',
  });

  useEffect(() => {
    api.get(`/documents/${params.id}`)
      .then((res) => setDocument(res.data))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/borrowings', {
      document_id: document?.id,
      ...borrowForm,
    });
    setBorrowModalOpen(false);
    const res = await api.get(`/documents/${params.id}`);
    setDocument(res.data);
  };

  const handleDownload = async () => {
    if (!document?.id) return;
    try {
      const res = await api.get(`/documents/${document.id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = window.document.createElement('a');
      link.href = url;
      link.setAttribute('download', document.file_name || 'document');
      window.document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      alert('File tidak tersedia');
    }
  };

  const handleReturn = async (borrowingId: number) => {
    if (!confirm('Konfirmasi pengembalian dokumen?')) return;
    await api.put(`/borrowings/${borrowingId}/return`, {
      return_notes: 'Dikembalikan dalam kondisi baik',
    });
    const res = await api.get(`/documents/${params.id}`);
    setDocument(res.data);
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-48" />
          <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded" />
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400">Dokumen tidak ditemukan</p>
        <Link href="/documents" className="text-blue-600 hover:underline mt-2 inline-block">
          Kembali ke daftar dokumen
        </Link>
      </div>
    );
  }

  const classificationColors: Record<string, string> = {
    public: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    internal: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    confidential: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    secret: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
  };

  const classificationLabels: Record<string, string> = {
    public: 'Publik',
    internal: 'Internal',
    confidential: 'Rahasia',
    secret: 'Sangat Rahasia',
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
          <ArrowLeft className="h-5 w-5 text-gray-700 dark:text-gray-300" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{document.title}</h1>
          <p className="text-gray-600 dark:text-gray-400">{document.document_number}</p>
        </div>
        <div className="flex gap-2">
          {document.file_path && (
            <button onClick={handleDownload} className="flex items-center gap-2 px-4 py-2 border dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300">
              <Download className="h-4 w-4" /> Unduh
            </button>
          )}
          {(isAdmin || isDepartmentHead) && document.status === 'active' && document.active_borrowings_count === 0 && (
            <button onClick={() => setBorrowModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
              Pinjamkan
            </button>
          )}
          {(isAdmin || isDepartmentHead) && (
            <Link href={`/documents/${document.id}/edit`} className="flex items-center gap-2 px-4 py-2 border dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300">
              <Edit className="h-4 w-4" /> Edit
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Info Card */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800 p-6">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Informasi Dokumen</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1"><FileText className="h-3 w-3" /> Nomor Dokumen</dt>
                <dd className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">{document.document_number}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1"><Tag className="h-3 w-3" /> Kategori</dt>
                <dd className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">{document.category?.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Departemen</dt>
                <dd className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">{document.department?.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1"><Shield className="h-3 w-3" /> Klasifikasi</dt>
                <dd className="mt-1">
                  <span className={`text-xs px-2 py-1 rounded-full ${classificationColors[document.classification]}`}>
                    {classificationLabels[document.classification]}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Status</dt>
                <dd className="mt-1">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    document.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' :
                    document.status === 'archived' ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' :
                    'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                  }`}>
                    {document.status === 'active' ? 'Aktif' :
                     document.status === 'archived' ? 'Diarsipkan' : 'Dihapus'}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Versi</dt>
                <dd className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">v{document.version}</dd>
              </div>
              {document.description && (
                <div className="sm:col-span-2">
                  <dt className="text-sm text-gray-500 dark:text-gray-400">Deskripsi</dt>
                  <dd className="text-sm text-gray-700 dark:text-gray-300 mt-1">{document.description}</dd>
                </div>
              )}
              {document.expiry_date && (
                <div>
                  <dt className="text-sm text-gray-500 dark:text-gray-400">Tanggal Kedaluwarsa</dt>
                  <dd className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {format(new Date(document.expiry_date), 'dd MMMM yyyy')}
                  </dd>
                </div>
              )}
              {document.retention_period && (
                <div>
                  <dt className="text-sm text-gray-500 dark:text-gray-400">Masa Simpan</dt>
                  <dd className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">{document.retention_period} hari</dd>
                </div>
              )}
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1"><User className="h-3 w-3" /> Dibuat Oleh</dt>
                <dd className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">{document.creator?.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1"><Calendar className="h-3 w-3" /> Tanggal Dibuat</dt>
                <dd className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                  {format(new Date(document.created_at), 'dd MMMM yyyy')}
                </dd>
              </div>
            </dl>

            {/* Tags */}
            {document.tags && document.tags.length > 0 && (
              <div className="mt-4 pt-4 border-t dark:border-gray-800">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {document.tags.map((tag, i) => (
                    <span key={i} className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded text-xs">{tag}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Keywords */}
            {document.keywords && document.keywords.length > 0 && (
              <div className="mt-4 pt-4 border-t dark:border-gray-800">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Kata Kunci</p>
                <div className="flex flex-wrap gap-2">
                  {document.keywords.map((kw, i) => (
                    <span key={i} className="px-2 py-1 bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded text-xs">{kw}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Borrowing History */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800">
            <div className="px-6 py-4 border-b dark:border-gray-800">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">Riwayat Peminjaman</h2>
            </div>
            {document.borrowings.length === 0 ? (
              <p className="p-6 text-sm text-gray-500 dark:text-gray-400 text-center">Belum ada riwayat peminjaman</p>
            ) : (
              <div className="divide-y dark:divide-gray-800">
                {document.borrowings.map((b) => (
                  <div key={b.id} className="px-6 py-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{b.borrower_name}</p>
                        {b.borrower_department && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">{b.borrower_department}</p>
                        )}
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Keperluan: {b.purpose}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          b.status === 'borrowed' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300' :
                          b.status === 'returned' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' :
                          'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                        }`}>
                          {b.status === 'borrowed' ? 'Dipinjam' :
                           b.status === 'returned' ? 'Dikembalikan' : 'Terlambat'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400 dark:text-gray-500">
                      <span>Peminjaman: {format(new Date(b.borrowed_date), 'dd MMM yyyy')}</span>
                      <span>Jatuh tempo: {format(new Date(b.due_date), 'dd MMM yyyy')}</span>
                      {b.returned_date && (
                        <span>Dikembalikan: {format(new Date(b.returned_date), 'dd MMM yyyy')}</span>
                      )}
                    </div>
                    {b.status === 'borrowed' && (isAdmin || isDepartmentHead) && (
                      <button
                        onClick={() => handleReturn(b.id)}
                        className="mt-2 text-xs px-3 py-1 bg-green-50 dark:bg-green-900/50 text-green-700 dark:text-green-300 rounded hover:bg-green-100 dark:hover:bg-green-900/70"
                      >
                        Kembalikan
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Version History */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800">
            <div className="px-4 py-3 border-b dark:border-gray-800">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">Riwayat Versi</h2>
            </div>
            <div className="divide-y dark:divide-gray-800">
              {document.versions.map((v) => (
                <div key={v.id} className="px-4 py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">v{v.version}</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {format(new Date(v.created_at), 'dd MMM yyyy')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{v.file_name}</p>
                  {v.changes_notes && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{v.changes_notes}</p>
                  )}
                  <p className="text-xs text-gray-400 dark:text-gray-500">oleh {v.creator?.name}</p>
                </div>
              ))}
            </div>
          </div>

          {/* File Info */}
          {document.file_name && (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800 p-4">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-sm mb-3">Informasi File</h2>
              <dl className="space-y-2">
                <div>
                  <dt className="text-xs text-gray-500 dark:text-gray-400">Nama File</dt>
                  <dd className="text-sm text-gray-900 dark:text-gray-100">{document.file_name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500 dark:text-gray-400">Tipe</dt>
                  <dd className="text-sm text-gray-900 dark:text-gray-100">{document.file_type}</dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500 dark:text-gray-400">Ukuran</dt>
                  <dd className="text-sm text-gray-900 dark:text-gray-100">
                    {document.file_size ? `${(document.file_size / 1024).toFixed(1)} KB` : '-'}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Borrow Modal */}
      {borrowModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="px-6 py-4 border-b dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">Form Peminjaman Dokumen</h3>
            </div>
            <form onSubmit={handleBorrow} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Keperluan</label>
                <textarea
                  required
                  value={borrowForm.purpose}
                  onChange={(e) => setBorrowForm({ ...borrowForm, purpose: e.target.value })}
                  className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  rows={3}
                  placeholder="Jelaskan keperluan peminjaman..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tanggal Pinjam</label>
                  <input
                    type="date"
                    required
                    value={borrowForm.borrowed_date}
                    onChange={(e) => setBorrowForm({ ...borrowForm, borrowed_date: e.target.value })}
                    className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Jatuh Tempo</label>
                  <input
                    type="date"
                    required
                    value={borrowForm.due_date}
                    onChange={(e) => setBorrowForm({ ...borrowForm, due_date: e.target.value })}
                    className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kondisi Dokumen Saat Dipinjam</label>
                <input
                  type="text"
                  value={borrowForm.condition_notes}
                  onChange={(e) => setBorrowForm({ ...borrowForm, condition_notes: e.target.value })}
                  className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  placeholder="Contoh: Baik, ada sedikit lipatan..."
                />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setBorrowModalOpen(false)} className="px-4 py-2 border dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                  Pinjamkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
