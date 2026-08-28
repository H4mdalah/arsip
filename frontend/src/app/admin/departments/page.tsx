'use client';

import { useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import { Plus, Edit, Trash2, Loader2, Building2 } from 'lucide-react';

interface Department {
  id: number;
  name: string;
  code: string;
  description: string;
  users_count: number;
  documents_count: number;
}

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editDept, setEditDept] = useState<Department | null>(null);
  const [form, setForm] = useState({ name: '', code: '', description: '' });
  const [saving, setSaving] = useState(false);
  const mountedRef = useRef(true);

  const fetchDepartments = async () => {
    setLoading(true);
    const res = await api.get('/departments');
    if (mountedRef.current) {
      setDepartments(res.data);
      setLoading(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    void fetchDepartments();
    return () => { mountedRef.current = false; };
  }, []);

  const openCreate = () => {
    setEditDept(null);
    setForm({ name: '', code: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (dept: Department) => {
    setEditDept(dept);
    setForm({ name: dept.name, code: dept.code, description: dept.description || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editDept) {
        await api.put(`/departments/${editDept.id}`, form);
      } else {
        await api.post('/departments', form);
      }
      setModalOpen(false);
      void fetchDepartments();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      alert(error.response?.data?.message || 'Gagal menyimpan departemen');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus departemen ini?')) return;
    try {
      await api.delete(`/departments/${id}`);
      void fetchDepartments();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      alert(error.response?.data?.message || 'Gagal menghapus departemen');
    }
  };

  const inputClass = "w-full px-3 py-2 border rounded-lg text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500";
  const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Departemen</h1>
          <p className="text-gray-600 dark:text-gray-400">Kelola departemen dalam organisasi</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
          <Plus className="h-4 w-4" /> Tambah Departemen
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
          </div>
        ) : departments.map((dept) => (
          <div key={dept.id} className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800 p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/50 rounded-lg">
                  <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-300" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">{dept.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Kode: {dept.code}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(dept)} className="p-1.5 text-gray-400 hover:text-yellow-600 dark:text-gray-500 dark:hover:text-yellow-400 rounded">
                  <Edit className="h-4 w-4" />
                </button>
                <button onClick={() => void handleDelete(dept.id)} className="p-1.5 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 rounded">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            {dept.description && (
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-3">{dept.description}</p>
            )}
            <div className="flex gap-4 mt-4 pt-3 border-t dark:border-gray-800">
              <span className="text-xs text-gray-500 dark:text-gray-400">{dept.users_count} pengguna</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">{dept.documents_count} dokumen</span>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="px-6 py-4 border-b dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{editDept ? 'Edit Departemen' : 'Tambah Departemen Baru'}</h3>
            </div>
            <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-4">
              <div>
                <label className={labelClass}>Nama Departemen *</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Contoh: Bagian Umum" />
              </div>
              <div>
                <label className={labelClass}>Kode Departemen *</label>
                <input type="text" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className={inputClass} placeholder="Contoh: UMUM" />
              </div>
              <div>
                <label className={labelClass}>Deskripsi</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} rows={3} placeholder="Deskripsi departemen..." />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300">Batal</button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
