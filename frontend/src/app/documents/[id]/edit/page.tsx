'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface Category {
  id: number;
  name: string;
}

interface Department {
  id: number;
  name: string;
}

export default function EditDocumentPage() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category_id: '',
    department_id: '',
    classification: 'internal',
    tags: '',
    keywords: '',
    expiry_date: '',
    retention_period: '',
    status: 'active',
    changes_notes: '',
  });
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    Promise.all([
      api.get(`/documents/${params.id}`),
      api.get('/categories'),
      api.get('/departments'),
    ]).then(([docRes, catRes, deptRes]) => {
      const doc = docRes.data;
      setForm({
        title: doc.title || '',
        description: doc.description || '',
        category_id: doc.category_id?.toString() || '',
        department_id: doc.department_id?.toString() || '',
        classification: doc.classification || 'internal',
        tags: doc.tags?.join(', ') || '',
        keywords: doc.keywords?.join(', ') || '',
        expiry_date: doc.expiry_date ? format(new Date(doc.expiry_date), 'yyyy-MM-dd') : '',
        retention_period: doc.retention_period?.toString() || '',
        status: doc.status || 'active',
        changes_notes: '',
      });
      setCategories(catRes.data);
      setDepartments(deptRes.data);
    }).finally(() => setFetching(false));
  }, [params.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('_method', 'PUT');

    Object.entries(form).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === 'tags' || key === 'keywords') {
          const arr = value.split(',').map((s: string) => s.trim()).filter(Boolean);
          arr.forEach((item, i) => formData.append(`${key}[${i}]`, item));
        } else {
          formData.append(key, value);
        }
      }
    });

    if (file) {
      formData.append('file', file);
    }

    try {
      await api.post(`/documents/${params.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      router.push(`/documents/${params.id}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
      const msg = error.response?.data?.message || Object.values(error.response?.data?.errors || {}).flat().join(', ');
      alert(msg || 'Gagal mengupdate dokumen');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Dokumen</h1>
          <p className="text-gray-600">Perbarui informasi dokumen</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul Dokumen *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kategori *</label>
            <select
              required
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">Pilih Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Departemen *</label>
            <select
              required
              value={form.department_id}
              onChange={(e) => setForm({ ...form, department_id: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">Pilih Departemen</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Klasifikasi</label>
            <select
              value={form.classification}
              onChange={(e) => setForm({ ...form, classification: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="public">Publik</option>
              <option value="internal">Internal</option>
              <option value="confidential">Rahasia</option>
              <option value="secret">Sangat Rahasia</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="active">Aktif</option>
              <option value="archived">Diarsipkan</option>
              <option value="disposed">Dihapus</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags (pisahkan dengan koma)</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kata Kunci (pisahkan dengan koma)</label>
            <input
              type="text"
              value={form.keywords}
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Kedaluwarsa</label>
            <input
              type="date"
              value={form.expiry_date}
              onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Masa Simpan (hari)</label>
            <input
              type="number"
              min="1"
              value={form.retention_period}
              onChange={(e) => setForm({ ...form, retention_period: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload File Baru (opsional)</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.png"
            />
          </div>

          {file && (
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Perubahan Versi</label>
              <input
                type="text"
                value={form.changes_notes}
                onChange={(e) => setForm({ ...form, changes_notes: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
                placeholder="Jelaskan perubahan yang dilakukan..."
              />
            </div>
          )}
        </div>

        <div className="flex gap-3 justify-end pt-4 border-t">
          <button type="button" onClick={() => router.back()} className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">
            Batal
          </button>
          <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}
