'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { 
  Plus, Edit2, Trash2, Loader2, UserCheck, UserX, 
  Users, Building2, Layers, ShieldCheck, Search 
} from 'lucide-react';
import { toast } from 'sonner';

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

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  department?: { id: number; name: string } | null;
  division?: { id: number; name: string } | null;
  created_at: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [filteredDivisions, setFilteredDivisions] = useState<Division[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'staff',
    department_id: '',
    division_id: '',
    is_active: true,
  });

  const [saving, setSaving] = useState(false);

  const fetchFilters = async () => {
    try {
      const [deptRes, divRes] = await Promise.all([
        api.get('/departments'),
        api.get('/divisions?all=true'),
      ]);
      setDepartments(deptRes.data.data || deptRes.data || []);
      setDivisions(divRes.data.data || divRes.data || []);
    } catch {
      toast.error('Gagal memuat master departemen/divisi');
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('per_page', '50');
      if (search) params.set('search', search);

      const res = await api.get(`/users?${params.toString()}`);
      setUsers(res.data.data || []);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Gagal memuat data pengguna');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilters();
    fetchUsers();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDeptChange = (deptId: string) => {
    setForm((prev) => ({ ...prev, department_id: deptId, division_id: '' }));
    if (!deptId) {
      setFilteredDivisions([]);
    } else {
      setFilteredDivisions(divisions.filter((d) => d.department_id === parseInt(deptId)));
    }
  };

  const openCreate = () => {
    setEditUser(null);
    setForm({
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
      role: 'staff',
      department_id: departments[0]?.id?.toString() || '',
      division_id: '',
      is_active: true,
    });
    if (departments[0]?.id) {
      setFilteredDivisions(divisions.filter((d) => d.department_id === departments[0].id));
    }
    setModalOpen(true);
  };

  const openEdit = (user: User) => {
    setEditUser(user);
    const deptId = user.department?.id?.toString() || '';
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      password_confirmation: '',
      role: user.role,
      department_id: deptId,
      division_id: user.division?.id?.toString() || '',
      is_active: user.is_active,
    });
    if (deptId) {
      setFilteredDivisions(divisions.filter((d) => d.department_id === parseInt(deptId)));
    } else {
      setFilteredDivisions([]);
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload: Record<string, any> = {
        name: form.name,
        email: form.email,
        role: form.role,
        department_id: form.department_id ? parseInt(form.department_id) : null,
        division_id: form.division_id ? parseInt(form.division_id) : null,
        is_active: form.is_active,
      };

      if (form.password) {
        payload.password = form.password;
        payload.password_confirmation = form.password_confirmation;
      }

      if (editUser) {
        await api.put(`/users/${editUser.id}`, payload);
        toast.success('Akun pengguna berhasil diperbarui');
      } else {
        await api.post('/users', payload);
        toast.success('Pengguna baru berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Gagal menyimpan data pengguna');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus akun pengguna ini?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('Pengguna berhasil dihapus');
      fetchUsers();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Gagal menghapus pengguna');
    }
  };

  const roleBadgeConfig: Record<string, { label: string; bg: string }> = {
    admin: { label: 'Administrator', bg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200/50' },
    department_head: { label: 'Kepala Bagian', bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/50' },
    staff: { label: 'Staff Arsiparis', bg: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200/50' },
  };

  const inputClass = "w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition";
  const labelClass = "block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5";

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600 dark:text-indigo-400">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Manajemen Pengguna & Hak Akses
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Kelola akun aparatur, penetapan unit departemen, divisi, dan wewenang sistem
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-600/20 transition cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Tambah Pengguna Baru
        </button>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama pengguna atau alamat email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400 mx-auto mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Memuat data pengguna...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="h-10 w-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Tidak ada pengguna yang cocok.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Nama Pengguna</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Role / Wewenang</th>
                  <th className="py-3.5 px-4">Departemen & Divisi</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {users.map((u) => {
                  const roleConfig = roleBadgeConfig[u.role] || { label: u.role, bg: 'bg-slate-100 text-slate-700' };

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                            {u.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-mono text-xs">
                        {u.email}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${roleConfig.bg}`}>
                          {roleConfig.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="space-y-0.5">
                          <p className="font-medium text-slate-800 dark:text-slate-200">
                            {u.department?.name || 'Seluruh Departemen'}
                          </p>
                          {u.division && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {u.division.name}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {u.is_active ? (
                          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-medium">
                            <UserCheck className="h-3 w-3" /> Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 font-medium">
                            <UserX className="h-3 w-3" /> Nonaktif
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button 
                            onClick={() => openEdit(u)} 
                            className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Edit Pengguna"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(u.id)} 
                            className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Hapus Pengguna"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                {editUser ? 'Perbarui Akun Pengguna' : 'Tambah Akun Pengguna Baru'}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className={labelClass}>Nama Lengkap *</label>
                <input 
                  type="text" 
                  required 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  className={inputClass} 
                  placeholder="Nama pegawai..."
                />
              </div>

              <div>
                <label className={labelClass}>Alamat Email *</label>
                <input 
                  type="email" 
                  required 
                  value={form.email} 
                  onChange={(e) => setForm({ ...form, email: e.target.value })} 
                  className={inputClass} 
                  placeholder="email@arsip.go.id"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    {editUser ? 'Password (Kosongkan jika tetap)' : 'Password *'}
                  </label>
                  <input 
                    type="password" 
                    required={!editUser} 
                    value={form.password} 
                    onChange={(e) => setForm({ ...form, password: e.target.value })} 
                    className={inputClass} 
                  />
                </div>
                <div>
                  <label className={labelClass}>Konfirmasi Password</label>
                  <input 
                    type="password" 
                    value={form.password_confirmation} 
                    onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} 
                    className={inputClass} 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Role *</label>
                  <select 
                    value={form.role} 
                    onChange={(e) => setForm({ ...form, role: e.target.value })} 
                    className={inputClass}
                  >
                    <option value="staff">Staff</option>
                    <option value="department_head">Kepala Bagian</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Departemen</label>
                  <select 
                    value={form.department_id} 
                    onChange={(e) => handleDeptChange(e.target.value)} 
                    className={inputClass}
                  >
                    <option value="">-- Pilih --</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Divisi</label>
                  <select 
                    value={form.division_id} 
                    disabled={!form.department_id}
                    onChange={(e) => setForm({ ...form, division_id: e.target.value })} 
                    className={`${inputClass} disabled:opacity-50`}
                  >
                    <option value="">-- Pilih --</option>
                    {filteredDivisions.map((div) => (
                      <option key={div.id} value={div.id}>{div.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="user_active" 
                  checked={form.is_active} 
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })} 
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                <label htmlFor="user_active" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Status Akun Aktif
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setModalOpen(false)} 
                  className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  disabled={saving} 
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/20 disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan Pengguna
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
