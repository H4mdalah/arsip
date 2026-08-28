'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { 
  Clock, AlertTriangle, CheckCircle, ArrowDownUp, Eye, 
  Search, Filter, Plus, FileText, Image as ImageIcon, Download, 
  RotateCcw, Loader2, X, Building2, Layers 
} from 'lucide-react';
import { toast } from 'sonner';

interface Borrowing {
  id: number;
  document?: {
    id: number;
    title: string;
    document_number: string;
    department?: { name: string };
  };
  borrower?: { id: number; name: string };
  borrower_name: string;
  borrower_department?: string;
  borrower_division?: { name: string };
  purpose: string;
  borrowed_date: string;
  due_date: string;
  returned_date: string | null;
  status: string;
  condition_notes?: string;
  return_notes?: string;
  proof_file_path?: string | null;
  proof_file_name?: string | null;
  proof_file_url?: string | null;
  is_overdue?: boolean;
}

export default function BorrowingsPage() {
  const { user, isAdmin, isDepartmentHead } = useAuth();
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Return modal state
  const [returnItem, setReturnItem] = useState<Borrowing | null>(null);
  const [returnNotes, setReturnNotes] = useState('Berkas fisik diterima kembali dalam kondisi baik dan lengkap');
  const [returning, setReturning] = useState(false);

  // Proof preview modal
  const [proofPreviewItem, setProofPreviewItem] = useState<Borrowing | null>(null);

  const fetchBorrowings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', currentPage.toString());
      params.set('per_page', '10');
      if (statusFilter) params.set('status', statusFilter);
      if (search) params.set('search', search);

      const res = await api.get(`/borrowings?${params.toString()}`);
      setBorrowings(res.data.data || []);
      if (res.data.meta) {
        setTotalPages(res.data.meta.last_page);
        setTotalItems(res.data.meta.total);
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Gagal memuat riwayat peminjaman');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBorrowings();
    }, 250);
    return () => clearTimeout(timer);
  }, [statusFilter, search, currentPage]);

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnItem) return;
    setReturning(true);
    try {
      await api.put(`/borrowings/${returnItem.id}/return`, {
        return_notes: returnNotes,
      });
      toast.success('Pengembalian dokumen berhasil dikonfirmasi');
      setReturnItem(null);
      fetchBorrowings();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Gagal mengonfirmasi pengembalian');
    } finally {
      setReturning(false);
    }
  };

  const statusBadgeConfig: Record<string, { label: string; bg: string; icon: any }> = {
    borrowed: { 
      label: 'Sedang Dipinjam', 
      bg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/50',
      icon: Clock
    },
    returned: { 
      label: 'Dikembalikan', 
      bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/50',
      icon: CheckCircle
    },
    overdue: { 
      label: 'Lewat Jatuh Tempo', 
      bg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200/50',
      icon: AlertTriangle
    },
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600 dark:text-indigo-400">
              <ArrowDownUp className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Transaksi Peminjaman Arsip
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Pencatatan sirkulasi, verifikasi bukti serah terima, dan kontrol jatuh tempo dokumen fisik
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/borrowings/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-600/20 transition cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Catat Peminjaman Baru
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama peminjam, nomor dokumen, atau keperluan..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="sm:col-span-4">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">Semua Status Peminjaman</option>
              <option value="borrowed">Sedang Dipinjam</option>
              <option value="overdue">Lewat Jatuh Tempo</option>
              <option value="returned">Sudah Dikembalikan</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400 mx-auto mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Memuat data peminjaman dokumen...</p>
          </div>
        ) : borrowings.length === 0 ? (
          <div className="p-12 text-center">
            <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto mb-3">
              <ArrowDownUp className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Tidak ada riwayat peminjaman</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              Belum ada arsip yang tercatat dipinjam dengan kriteria pencarian ini.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Dokumen yang Dipinjam</th>
                  <th className="py-3.5 px-4">Identitas Peminjam & Divisi</th>
                  <th className="py-3.5 px-4">Keperluan</th>
                  <th className="py-3.5 px-4">Periode Peminjaman</th>
                  <th className="py-3.5 px-4 text-center">Bukti Fisik</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {borrowings.map((b) => {
                  const badge = statusBadgeConfig[b.status] || statusBadgeConfig.borrowed;
                  const BadgeIcon = badge.icon;

                  return (
                    <tr 
                      key={b.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      {/* Document info */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex items-start gap-2.5">
                          <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div>
                            <Link
                              href={`/documents/${b.document?.id}`}
                              className="font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 line-clamp-1 transition"
                            >
                              {b.document?.title || 'Dokumen'}
                            </Link>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                              {b.document?.document_number || '-'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Borrower & Division */}
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {b.borrower_name || b.borrower?.name}
                        </p>
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          <Layers className="h-3 w-3 text-indigo-500" />
                          <span>{b.borrower_division?.name || b.borrower_department || 'Divisi Tidak Spesifik'}</span>
                        </div>
                      </td>

                      {/* Purpose */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                          {b.purpose}
                        </p>
                      </td>

                      {/* Dates */}
                      <td className="py-3.5 px-4 text-xs">
                        <p className="text-slate-700 dark:text-slate-300 font-medium">
                          Pinjam: {b.borrowed_date}
                        </p>
                        <p className={`mt-0.5 ${b.status === 'overdue' ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                          Jatuh tempo: {b.due_date}
                        </p>
                        {b.returned_date && (
                          <p className="text-emerald-600 dark:text-emerald-400 text-[11px] mt-0.5">
                            Kembali: {b.returned_date}
                          </p>
                        )}
                      </td>

                      {/* Proof File button */}
                      <td className="py-3.5 px-4 text-center">
                        {b.proof_file_path ? (
                          <button
                            onClick={() => setProofPreviewItem(b)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800 transition cursor-pointer"
                          >
                            <ImageIcon className="h-3.5 w-3.5" /> Lihat Bukti
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Tanpa Berkas</span>
                        )}
                      </td>

                      {/* Status badge */}
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${badge.bg}`}>
                          <BadgeIcon className="h-3 w-3" />
                          {badge.label}
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {b.status !== 'returned' && (isAdmin || isDepartmentHead || b.borrower?.id === user?.id) && (
                            <button
                              onClick={() => setReturnItem(b)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition cursor-pointer"
                              title="Konfirmasi Pengembalian Dokumen"
                            >
                              <RotateCcw className="h-3 w-3" /> Kembalikan
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Menampilkan {borrowings.length} dari total {totalItems} transaksi
            </p>
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition cursor-pointer"
              >
                Sebelumnya
              </button>
              <span className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300">
                Halaman {currentPage} dari {totalPages}
              </span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition cursor-pointer"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Proof Preview Modal */}
      {proofPreviewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  Bukti Dokumentasi Pengambilan
                </h3>
              </div>
              <button
                onClick={() => setProofPreviewItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl text-xs space-y-1">
                <p><span className="text-slate-400">Peminjam:</span> <strong className="text-slate-800 dark:text-slate-200">{proofPreviewItem.borrower_name}</strong></p>
                <p><span className="text-slate-400">Dokumen:</span> <strong className="text-slate-800 dark:text-slate-200">{proofPreviewItem.document?.title}</strong></p>
                <p><span className="text-slate-400">Nama Berkas:</span> {proofPreviewItem.proof_file_name}</p>
              </div>

              {proofPreviewItem.proof_file_url ? (
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-black/5 flex items-center justify-center min-h-48">
                  {proofPreviewItem.proof_file_path?.endsWith('.pdf') ? (
                    <div className="p-8 text-center">
                      <FileText className="h-12 w-12 text-indigo-500 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Berkas Berita Acara PDF</p>
                      <a
                        href={proofPreviewItem.proof_file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 mt-3 px-4 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold shadow-xs hover:bg-indigo-700"
                      >
                        <Download className="h-3.5 w-3.5" /> Buka / Unduh PDF
                      </a>
                    </div>
                  ) : (
                    <img 
                      src={proofPreviewItem.proof_file_url} 
                      alt="Bukti Pengambilan" 
                      className="max-h-72 w-auto object-contain mx-auto"
                    />
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-6">URL Berkas tidak tersedia</p>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setProofPreviewItem(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Return Document Modal */}
      {returnItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RotateCcw className="h-5 w-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  Konfirmasi Pengembalian Dokumen
                </h3>
              </div>
              <button
                onClick={() => setReturnItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleReturnSubmit} className="p-6 space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl text-xs space-y-1.5">
                <p><span className="text-slate-400">Dokumen:</span> <strong className="text-slate-800 dark:text-slate-200">{returnItem.document?.title}</strong></p>
                <p><span className="text-slate-400">Peminjam:</span> {returnItem.borrower_name}</p>
                <p><span className="text-slate-400">Divisi:</span> {returnItem.borrower_division?.name || returnItem.borrower_department || '-'}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Catatan Kondisi Pengembalian *
                </label>
                <textarea
                  required
                  rows={3}
                  value={returnNotes}
                  onChange={(e) => setReturnNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  placeholder="Kondisi dokumen fisik saat dikembalikan..."
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setReturnItem(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={returning}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {returning && <Loader2 className="h-4 w-4 animate-spin" />}
                  Konfirmasi Pengembalian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
