'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { 
  FileText, ArrowDownUp, AlertTriangle, Building2, Users, 
  Layers, Clock, Plus, ArrowRight, ShieldCheck, CheckCircle2, 
  Archive, Sparkles, TrendingUp 
} from 'lucide-react';
import { format } from 'date-fns';

interface DashboardStats {
  stats: {
    total_documents: number;
    active_documents: number;
    archived_documents: number;
    total_borrowings: number;
    overdue_borrowings: number;
    total_divisions?: number;
    total_departments?: number;
    total_categories?: number;
    total_users?: number;
  };
  recent_documents: Array<{
    id: number;
    title: string;
    document_number: string;
    category?: { name: string };
    department?: { name: string };
    division?: { name: string };
    created_at: string;
    archive_date?: string;
  }>;
  recent_borrowings: Array<{
    id: number;
    document?: { title: string; document_number: string };
    borrower_name: string;
    borrower?: { name: string };
    borrower_division?: { name: string };
    due_date: string;
    status: string;
    borrowed_date: string;
  }>;
}

export default function DashboardPage() {
  const { user, isAdmin, isDepartmentHead } = useAuth();
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const statCards = [
    {
      label: 'Total Dokumen Arsip',
      value: data.stats.total_documents,
      icon: FileText,
      desc: `${data.stats.active_documents || 0} arsip aktif tersedia`,
      gradient: 'from-indigo-500/10 to-indigo-600/5 text-indigo-600 dark:text-indigo-400 border-indigo-200/60 dark:border-indigo-900/40',
      iconBg: 'bg-indigo-600 text-white',
    },
    {
      label: 'Peminjaman Aktif',
      value: data.stats.total_borrowings,
      icon: ArrowDownUp,
      desc: `${data.stats.overdue_borrowings || 0} lewat jatuh tempo`,
      gradient: 'from-emerald-500/10 to-emerald-600/5 text-emerald-600 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-900/40',
      iconBg: 'bg-emerald-600 text-white',
    },
    {
      label: 'Divisi Terdaftar',
      value: data.stats.total_divisions || 6,
      icon: Layers,
      desc: `Terbagi dalam ${data.stats.total_departments || 3} departemen`,
      gradient: 'from-purple-500/10 to-purple-600/5 text-purple-600 dark:text-purple-400 border-purple-200/60 dark:border-purple-900/40',
      iconBg: 'bg-purple-600 text-white',
    },
    {
      label: 'Pengguna Sistem',
      value: data.stats.total_users || 9,
      icon: Users,
      desc: 'Admin, Kepala Bagian & Staff',
      gradient: 'from-amber-500/10 to-amber-600/5 text-amber-600 dark:text-amber-400 border-amber-200/60 dark:border-amber-900/40',
      iconBg: 'bg-amber-600 text-white',
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 p-6 lg:p-8 text-white shadow-xl shadow-indigo-950/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-indigo-200 border border-white/10">
              <Sparkles className="h-3.5 w-3.5" /> DPDU — Holding Perkebunan Nusantara PTPN III (Persero)
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight">
              Selamat Datang, {user?.name || 'Insan PTPN III'}
            </h1>
            <p className="text-sm text-indigo-100/80 leading-relaxed">
              Portal pengarsipan digital & fisik Divisi Pengadaan dan Umum (DPDU) Holding Perkebunan Nusantara PTPN III (Persero) untuk pengelolaan, penelusuran klasifikasi dokumen, dan pencatatan transaksi peminjaman berkas secara akuntabel.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
            <Link
              href="/documents/create"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-bold shadow-md transition hover:scale-[1.02] cursor-pointer"
            >
              <Plus className="h-4 w-4 text-indigo-600" /> Catat Arsip Baru
            </Link>
            <Link
              href="/borrowings/create"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-700/80 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold border border-indigo-500/30 transition hover:scale-[1.02] cursor-pointer"
            >
              <ArrowDownUp className="h-4 w-4" /> Ajukan Peminjaman
            </Link>
          </div>
        </div>

        {/* Subtle background decoration */}
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <div
            key={i}
            className={`group p-5 rounded-2xl bg-white dark:bg-slate-900 border ${stat.gradient} shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {stat.label}
              </span>
              <div className={`p-2.5 rounded-xl ${stat.iconBg} shadow-xs group-hover:scale-110 transition`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                {stat.value}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
                {stat.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Documents */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                Arsip Dokumen Terbaru
              </h2>
            </div>
            <Link
              href="/documents"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              Lihat Semua <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recent_documents.length === 0 ? (
              <p className="p-6 text-xs text-slate-400 text-center">Belum ada dokumen yang tercatat</p>
            ) : (
              data.recent_documents.map((doc) => (
                <div key={doc.id} className="p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/documents/${doc.id}`}
                        className="font-semibold text-xs lg:text-sm text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 line-clamp-1"
                      >
                        {doc.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                          {doc.document_number}
                        </span>
                        {doc.division && (
                          <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                            • {doc.division.name}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0 font-medium">
                      {doc.archive_date || (doc.created_at ? format(new Date(doc.created_at), 'dd MMM yyyy') : '')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Borrowings */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowDownUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                Aktivitas Peminjaman Terkini
              </h2>
            </div>
            <Link
              href="/borrowings"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              Lihat Semua <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recent_borrowings.length === 0 ? (
              <p className="p-6 text-xs text-slate-400 text-center">Belum ada aktivitas peminjaman</p>
            ) : (
              data.recent_borrowings.map((b) => (
                <div key={b.id} className="p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-xs lg:text-sm text-slate-900 dark:text-slate-100 line-clamp-1">
                        {b.document?.title || 'Dokumen'}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Peminjam: <strong className="text-slate-700 dark:text-slate-300">{b.borrower_name || b.borrower?.name}</strong> 
                        {b.borrower_division && ` (${b.borrower_division.name})`}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        b.status === 'borrowed' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400' :
                        b.status === 'returned' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400' :
                        'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400'
                      }`}>
                        {b.status === 'borrowed' ? 'Dipinjam' : b.status === 'returned' ? 'Kembali' : 'Terlambat'}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1">Jatuh tempo: {b.due_date}</p>
                    </div>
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
