'use client';

import { useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { Plus, Search, FileText, Edit, Trash2, Eye } from 'lucide-react';
import { format } from 'date-fns';

interface Document {
  id: number;
  title: string;
  document_number: string;
  category: { id: number; name: string };
  department: { id: number; name: string };
  classification: string;
  status: string;
  version: number;
  active_borrowings_count: number;
  created_at: string;
  creator: { name: string };
}

interface Category {
  id: number;
  name: string;
}

interface Department {
  id: number;
  name: string;
}

export default function DocumentsPage() {
  const { isAdmin, isDepartmentHead } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const mountedRef = useRef(true);

  const fetchDocuments = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      if (search) params.set('search', search);
      if (categoryFilter) params.set('category_id', categoryFilter);
      if (departmentFilter) params.set('department_id', departmentFilter);
      if (statusFilter) params.set('status', statusFilter);

      const res = await api.get(`/documents?${params.toString()}`);
      if (mountedRef.current) {
        setDocuments(res.data.data);
        setCurrentPage(res.data.current_page);
        setLastPage(res.data.last_page);
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    Promise.all([
      api.get('/categories'),
      api.get('/departments'),
    ]).then(([catRes, deptRes]) => {
      if (mountedRef.current) {
        setCategories(catRes.data);
        setDepartments(deptRes.data);
      }
    });
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void fetchDocuments(1);
    return () => { mountedRef.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, categoryFilter, departmentFilter, statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchDocuments(1);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus dokumen ini?')) return;
    await api.delete(`/documents/${id}`);
    void fetchDocuments(currentPage);
  };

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

  const inputClass = "px-3 py-2 border rounded-lg text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500";

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dokumen</h1>
          <p className="text-gray-600 dark:text-gray-400">Kelola semua dokumen arsip</p>
        </div>
        {(isAdmin || isDepartmentHead) && (
          <Link
            href="/documents/create"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
          >
            <Plus className="h-4 w-4" />
            Tambah Dokumen
          </Link>
        )}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800 p-4 mb-6">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Cari dokumen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 border rounded-lg text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={inputClass}
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className={inputClass}
          >
            <option value="">Semua Departemen</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={inputClass}
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="archived">Diarsipkan</option>
            <option value="disposed">Dihapus</option>
          </select>
        </form>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
          </div>
        ) : documents.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            Tidak ada dokumen ditemukan
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Dokumen</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Kategori</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Departemen</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Klasifikasi</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Dibuat</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{doc.title}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{doc.document_number} | v{doc.version}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{doc.category?.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{doc.department?.name}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${classificationColors[doc.classification] || ''}`}>
                        {classificationLabels[doc.classification] || doc.classification}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        doc.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' :
                        doc.status === 'archived' ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' :
                        'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                      }`}>
                        {doc.status === 'active' ? 'Aktif' :
                         doc.status === 'archived' ? 'Diarsipkan' : 'Dihapus'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(doc.created_at), 'dd MMM yyyy')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/documents/${doc.id}`} className="p-1.5 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded">
                          <Eye className="h-4 w-4" />
                        </Link>
                        {(isAdmin || isDepartmentHead) && (
                          <>
                            <Link href={`/documents/${doc.id}/edit`} className="p-1.5 text-gray-400 hover:text-yellow-600 dark:text-gray-500 dark:hover:text-yellow-400 rounded">
                              <Edit className="h-4 w-4" />
                            </Link>
                            <button onClick={() => void handleDelete(doc.id)} className="p-1.5 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 rounded">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {lastPage > 1 && (
          <div className="px-4 py-3 border-t dark:border-gray-800 flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">Halaman {currentPage} dari {lastPage}</p>
            <div className="flex gap-2">
              <button
                onClick={() => void fetchDocuments(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border dark:border-gray-700 rounded disabled:opacity-50 text-gray-700 dark:text-gray-300"
              >
                Sebelumnya
              </button>
              <button
                onClick={() => void fetchDocuments(currentPage + 1)}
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
