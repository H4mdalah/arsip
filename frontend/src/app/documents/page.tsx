'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { 
  Plus, Search, FileText, Edit2, Trash2, Eye, 
  Filter, Calendar, Building2, Layers, Loader2, AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';

interface Document {
  id: number;
  title: string;
  document_number: string;
  category?: { id: number; name: string };
  department?: { id: number; name: string; code: string };
  division?: { id: number; name: string; code: string | null };
  classification: string;
  archive_date?: string | null;
  status: string;
  version: number;
  is_available_for_borrow: boolean;
  active_borrowings_count?: number;
  created_at: string;
  creator?: { name: string };
}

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

export default function DocumentsPage() {
  const { user, isAdmin, isDepartmentHead } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [filteredDivisions, setFilteredDivisions] = useState<Division[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [divisionFilter, setDivisionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Delete modal state
  const [deleteDoc, setDeleteDoc] = useState<Document | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchFilters = async () => {
    try {
      const [catRes, deptRes, divRes] = await Promise.all([
        api.get('/categories'),
        api.get('/departments'),
        api.get('/divisions?all=true'),
      ]);
      setCategories(catRes.data.data || catRes.data || []);
      setDepartments(deptRes.data.data || deptRes.data || []);
      const allDivs = divRes.data.data || divRes.data || [];
      setDivisions(allDivs);
      setFilteredDivisions(allDivs);
    } catch {
      toast.error('Gagal memuat filter kategori & divisi');
    }
  };

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', currentPage.toString());
      params.set('per_page', '10');
      if (search) params.set('search', search);
      if (categoryFilter) params.set('category_id', categoryFilter);
      if (departmentFilter) params.set('department_id', departmentFilter);
      if (divisionFilter) params.set('division_id', divisionFilter);
      if (statusFilter) params.set('status', statusFilter);
      if (dateFrom) params.set('archive_date_from', dateFrom);
      if (dateTo) params.set('archive_date_to', dateTo);

      const res = await api.get(`/documents?${params.toString()}`);
      setDocuments(res.data.data || []);
      if (res.data.meta) {
        setTotalPages(res.data.meta.last_page);
        setTotalItems(res.data.meta.total);
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Gagal memuat daftar dokumen');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  // Filter divisions when department changes
  useEffect(() => {
    if (!departmentFilter) {
      setFilteredDivisions(divisions);
    } else {
      setFilteredDivisions(divisions.filter((d) => d.department_id === parseInt(departmentFilter)));
    }
    setDivisionFilter('');
  }, [departmentFilter, divisions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDocuments();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, categoryFilter, departmentFilter, divisionFilter, statusFilter, dateFrom, dateTo, currentPage]);

  const handleDelete = async () => {
    if (!deleteDoc) return;
    setDeleting(true);
    try {
      await api.delete(`/documents/${deleteDoc.id}`);
      toast.success('Dokumen berhasil dihapus');
      setDeleteDoc(null);
      fetchDocuments();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Gagal menghapus dokumen');
    } finally {
      setDeleting(false);
    }
  };

  const classificationConfig: Record<string, { label: string; bg: string }> = {
    public: { label: 'Publik', bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/50' },
    internal: { label: 'Internal', bg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200/50' },
    confidential: { label: 'Rahasia', bg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/50' },
    secret: { label: 'Sangat Rahasia', bg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200/50' },
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600 dark:text-indigo-400">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Daftar Arsip Dokumen DPDU
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Pencarian, pemfilteran divisi, dan penelusuran seluruh dokumen arsip instansi
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/documents/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-600/20 transition cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Tambah Arsip Baru
        </Link>
      </div>

      {/* Advanced Filter Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search bar */}
          <div className="md:col-span-4 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari judul, nomor surat, kata kunci..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* Department Filter */}
          <div className="md:col-span-3">
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">Semua Departemen</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          {/* Division Filter */}
          <div className="md:col-span-3">
            <select
              value={divisionFilter}
              onChange={(e) => {
                setDivisionFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">Semua Divisi</option>
              {filteredDivisions.map((div) => (
                <option key={div.id} value={div.id}>
                  {div.name} {div.code ? `(${div.code})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div className="md:col-span-2">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Range filters & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-12 gap-3 pt-1 border-t border-slate-100 dark:border-slate-800/60">
          <div className="md:col-span-4 flex items-center gap-2">
            <span className="text-xs text-slate-500 whitespace-nowrap">Tgl Arsip Dari:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <span className="text-xs text-slate-500 whitespace-nowrap">Sampai:</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <span className="text-xs text-slate-500 whitespace-nowrap">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              <option value="">Semua Status</option>
              <option value="active">Aktif (Tersedia)</option>
              <option value="archived">Diarsipkan</option>
              <option value="disposed">Dimusnahkan</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Documents Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400 mx-auto mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Memuat daftar dokumen arsip...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="p-12 text-center">
            <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto mb-3">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Tidak ada dokumen ditemukan</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              Cobalah ubah filter tanggal atau kata kunci pencarian Anda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Informasi Dokumen</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4">Departemen & Divisi</th>
                  <th className="py-3.5 px-4">Tanggal Arsip</th>
                  <th className="py-3.5 px-4">Klasifikasi</th>
                  <th className="py-3.5 px-4 text-center">Ketersediaan</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {documents.map((doc) => {
                  const classConf = classificationConfig[doc.classification] || {
                    label: doc.classification,
                    bg: 'bg-slate-100 text-slate-700',
                  };

                  return (
                    <tr 
                      key={doc.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      {/* Document title & number */}
                      <td className="py-3.5 px-4 max-w-md">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <Link 
                              href={`/documents/${doc.id}`}
                              className="font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 line-clamp-1 transition"
                            >
                              {doc.title}
                            </Link>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                {doc.document_number}
                              </span>
                              <span>•</span>
                              <span>v{doc.version}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {doc.category?.name || '-'}
                        </span>
                      </td>

                      {/* Department & Division */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                            <Building2 className="h-3 w-3 text-slate-400" />
                            <span>{doc.department?.name || '-'}</span>
                          </div>
                          {doc.division && (
                            <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 pl-4">
                              <Layers className="h-2.5 w-2.5 text-indigo-500" />
                              <span>{doc.division.name}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Archive Date */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>{doc.archive_date || '-'}</span>
                        </div>
                      </td>

                      {/* Classification */}
                      <td className="py-3.5 px-4">
                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${classConf.bg}`}>
                          {classConf.label}
                        </span>
                      </td>

                      {/* Availability status */}
                      <td className="py-3.5 px-4 text-center">
                        {doc.is_available_for_borrow ? (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                            Tersedia
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400">
                            Dipinjam
                          </span>
                        )}
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/documents/${doc.id}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-slate-800 transition"
                            title="Lihat Detail Dokumen"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>

                          {(isAdmin || isDepartmentHead) && (
                            <>
                              <Link
                                href={`/documents/${doc.id}/edit`}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:text-slate-400 dark:hover:text-amber-400 dark:hover:bg-slate-800 transition"
                                title="Edit Dokumen"
                              >
                                <Edit2 className="h-4 w-4" />
                              </Link>
                              <button
                                onClick={() => setDeleteDoc(doc)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-slate-800 transition cursor-pointer"
                                title="Hapus Dokumen"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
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
              Menampilkan {documents.length} dari total {totalItems} arsip dokumen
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

      {/* Delete Confirmation Modal */}
      {deleteDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 text-center">
            <div className="h-12 w-12 rounded-full bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Konfirmasi Hapus Dokumen
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Apakah Anda yakin ingin menghapus dokumen <span className="font-semibold text-slate-800 dark:text-slate-200">"{deleteDoc.title}"</span> ({deleteDoc.document_number})?
            </p>
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteDoc(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-600/20 disabled:opacity-50 transition cursor-pointer"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Ya, Hapus Dokumen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
