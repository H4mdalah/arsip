'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { FileText, ArrowDownUp, AlertTriangle, Building2, Users, FolderOpen, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface DashboardStats {
  stats: {
    total_documents: number;
    active_documents: number;
    archived_documents: number;
    total_borrowings: number;
    overdue_borrowings: number;
    total_users?: number;
    total_departments?: number;
    total_categories?: number;
    department_documents?: number;
    department_borrowings?: number;
  };
  recent_documents: Array<{
    id: number;
    title: string;
    document_number: string;
    category: { name: string };
    department: { name: string };
    created_at: string;
  }>;
  recent_borrowings: Array<{
    id: number;
    document: { title: string };
    borrower: { name: string };
    due_date: string;
    status: string;
    borrowed_date: string;
  }>;
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const statCards = [
    { label: 'Total Dokumen', value: data.stats.total_documents, icon: FileText, color: 'blue' },
    { label: 'Dokumen Aktif', value: data.stats.active_documents, icon: FileText, color: 'green' },
    { label: 'Sedang Dipinjam', value: data.stats.total_borrowings, icon: ArrowDownUp, color: 'yellow' },
    { label: 'Terlambat Dikembalikan', value: data.stats.overdue_borrowings, icon: AlertTriangle, color: 'red' },
  ];

  if (isAdmin) {
    statCards.push(
      { label: 'Total Pengguna', value: data.stats.total_users || 0, icon: Users, color: 'purple' },
      { label: 'Total Departemen', value: data.stats.total_departments || 0, icon: Building2, color: 'indigo' },
      { label: 'Total Kategori', value: data.stats.total_categories || 0, icon: FolderOpen, color: 'pink' },
    );
  }

  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    red: 'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    pink: 'bg-pink-50 text-pink-600',
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Selamat datang, {user?.name}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800 p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${colorClasses[stat.color]}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Documents */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800">
          <div className="px-4 py-3 border-b dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">Dokumen Terbaru</h2>
          </div>
          <div className="divide-y dark:divide-gray-800">
            {data.recent_documents.length === 0 ? (
              <p className="p-4 text-sm text-gray-500 dark:text-gray-400">Belum ada dokumen</p>
            ) : (
              data.recent_documents.map((doc) => (
                <div key={doc.id} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{doc.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{doc.document_number}</p>
                    </div>
                    <span className="text-xs text-gray-400 dark:text-gray-500">{doc.category?.name}</span>
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {format(new Date(doc.created_at), 'dd MMM yyyy')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Borrowings */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800">
          <div className="px-4 py-3 border-b dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">Peminjaman Terbaru</h2>
          </div>
          <div className="divide-y dark:divide-gray-800">
            {data.recent_borrowings.length === 0 ? (
              <p className="p-4 text-sm text-gray-500 dark:text-gray-400">Belum ada peminjaman</p>
            ) : (
              data.recent_borrowings.map((borrowing) => (
                <div key={borrowing.id} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{borrowing.document?.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Dipinjam: {borrowing.borrower?.name}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      borrowing.status === 'borrowed' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300' :
                      borrowing.status === 'returned' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' :
                      'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                    }`}>
                      {borrowing.status === 'borrowed' ? 'Dipinjam' :
                       borrowing.status === 'returned' ? 'Dikembalikan' : 'Terlambat'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-xs text-gray-400 dark:text-gray-500">
                    <Clock className="h-3 w-3" />
                    Jatuh tempo: {format(new Date(borrowing.due_date), 'dd MMM yyyy')}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
