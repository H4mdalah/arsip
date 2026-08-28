'use client';

import { useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { Clock, AlertTriangle, CheckCircle, ArrowDownUp, Eye } from 'lucide-react';
import { format } from 'date-fns';

interface Borrowing {
  id: number;
  document: {
    id: number;
    title: string;
    document_number: string;
    department: { name: string };
  };
  borrower: { id: number; name: string };
  borrower_name: string;
  borrower_department: string;
  purpose: string;
  borrowed_date: string;
  due_date: string;
  returned_date: string | null;
  status: string;
  condition_notes: string;
}

export default function BorrowingsPage() {
  const { user, isAdmin, isDepartmentHead } = useAuth();
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const mountedRef = useRef(true);
  const statusFilterRef = useRef(statusFilter);

  useEffect(() => {
    statusFilterRef.current = statusFilter;
  }, [statusFilter]);

  const fetchBorrowings = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      if (statusFilterRef.current) params.set('status', statusFilterRef.current);

      const res = await api.get(`/borrowings?${params.toString()}`);
      if (mountedRef.current) {
        setBorrowings(res.data.data);
        setCurrentPage(res.data.current_page);
        setLastPage(res.data.last_page);
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    void fetchBorrowings(1);
    return () => { mountedRef.current = false; };
  }, [statusFilter]);

  const handleReturn = async (id: number) => {
    if (!confirm('Konfirmasi pengembalian dokumen?')) return;
    await api.put(`/borrowings/${id}/return`, {
      return_notes: 'Dikembalikan dalam kondisi baik',
    });
    void fetchBorrowings(currentPage);
  };

  const statusConfig: Record<string, { label: string; icon: typeof Clock; color: string }> = {
    borrowed: { label: 'Dipinjam', icon: Clock, color: 'text-yellow-600 bg-yellow-50 dark:text-yellow-300 dark:bg-yellow-900/50' },
    returned: { label: 'Dikembalikan', icon: CheckCircle, color: 'text-green-600 bg-green-50 dark:text-green-300 dark:bg-green-900/50' },
    overdue: { label: 'Terlambat', icon: AlertTriangle, color: 'text-red-600 bg-red-50 dark:text-red-300 dark:bg-red-900/50' },
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Peminjaman</h1>
          <p className="text-gray-600 dark:text-gray-400">
            {isAdmin || isDepartmentHead ? 'Kelola peminjaman dokumen' : 'Peminjaman saya'}
          </p>
        </div>
        <Link
          href="/borrowings/create"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
        >
          <ArrowDownUp className="h-4 w-4" />
          Ajukan Peminjaman
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800 p-4 mb-6">
        <div className="flex gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          >
            <option value="">Semua Status</option>
            <option value="borrowed">Dipinjam</option>
            <option value="returned">Dikembalikan</option>
            <option value="overdue">Terlambat</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
          </div>
        ) : borrowings.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            Tidak ada data peminjaman
          </div>
        ) : (
          <div className="divide-y dark:divide-gray-800">
            {borrowings.map((b) => {
              const config = statusConfig[b.status] || statusConfig.borrowed;
              const StatusIcon = config.icon;
              const isOverdue = b.status === 'overdue' || (b.status === 'borrowed' && new Date(b.due_date) < new Date());

              return (
                <div key={b.id} className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Link href={`/documents/${b.document?.id}`} className="font-medium text-gray-900 hover:text-blue-600 dark:text-gray-100 dark:hover:text-blue-400 text-sm">
                          {b.document?.title}
                        </Link>
                        <span className="text-xs text-gray-400 dark:text-gray-500">({b.document?.document_number})</span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Dipinjam oleh: {b.borrower_name || b.borrower?.name}</p>
                      {b.borrower_department && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">Departemen: {b.borrower_department}</p>
                      )}
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Keperluan: {b.purpose}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${config.color}`}>
                          <StatusIcon className="h-3 w-3" />
                          {config.label}
                        </div>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          Pinjam: {format(new Date(b.borrowed_date), 'dd MMM yyyy')}
                        </p>
                        <p className={`text-xs mt-1 ${isOverdue ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-400 dark:text-gray-500'}`}>
                          Jatuh tempo: {format(new Date(b.due_date), 'dd MMM yyyy')}
                        </p>
                        {b.returned_date && (
                          <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                            Dikembalikan: {format(new Date(b.returned_date), 'dd MMM yyyy')}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1">
                        <Link href={`/documents/${b.document?.id}`} className="p-1.5 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded" title="Lihat Dokumen">
                          <Eye className="h-4 w-4" />
                        </Link>
                        {b.status === 'borrowed' && (isAdmin || isDepartmentHead || b.borrower?.id === user?.id) && (
                          <button
                            onClick={() => void handleReturn(b.id)}
                            className="p-1.5 text-gray-400 hover:text-green-600 dark:text-gray-500 dark:hover:text-green-400 rounded"
                            title="Kembalikan"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {lastPage > 1 && (
          <div className="px-4 py-3 border-t dark:border-gray-800 flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">Halaman {currentPage} dari {lastPage}</p>
            <div className="flex gap-2">
              <button
                onClick={() => void fetchBorrowings(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border dark:border-gray-700 rounded disabled:opacity-50 text-gray-700 dark:text-gray-300"
              >
                Sebelumnya
              </button>
              <button
                onClick={() => void fetchBorrowings(currentPage + 1)}
                disabled={currentPage === lastPage}
                className="px-3 py-1 text-sm border dark:border-gray-700 rounded disabled:opacity-50 text-gray-700 dark:text-gray-300"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
