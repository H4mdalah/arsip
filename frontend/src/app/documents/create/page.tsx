'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { ArrowLeft, Loader2 } from 'lucide-react';

interface Category {
  id: number;
  name: string;
  children?: Category[];
}

interface Department {
  id: number;
  name: string;
}

export default function CreateDocumentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    document_number: '',
    category_id: '',
    department_id: '',
    classification: 'internal',
    tags: '',
    keywords: '',
    expiry_date: '',
    retention_period: '',
  });
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get('/departments'),
    ]).then(([catRes, deptRes]) => {
      setCategories(catRes.data);
      setDepartments(deptRes.data);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value) {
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
      await api.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      router.push('/documents');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
      const msg = error.response?.data?.message || Object.values(error.response?.data?.errors || {}).flat().join(', ');
      alert(msg || 'Gagal menyimpan dokumen');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tambah Dokumen Baru</h1>
          <p className="text-gray-600">Isi informasi dokumen yang akan disimpan</p>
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
              placeholder="Masukkan judul dokumen"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Dokumen *</label>
            <input
              type="text"
              required
              value={form.document_number}
              onChange={(e) => setForm({ ...form, document_number: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              placeholder="Contoh: SK-001/2026"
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

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              rows={3}
              placeholder="Deskripsi singkat tentang dokumen..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags (pisahkan dengan koma)</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              placeholder="Contoh: penting, 2026, referensi"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kata Kunci (pisahkan dengan koma)</label>
            <input
              type="text"
              value={form.keywords}
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              placeholder="Contoh: keputusan, SK, anggaran"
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
              placeholder="Contoh: 3650 (10 tahun)"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">File Dokumen</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.png"
            />
            <p className="text-xs text-gray-500 mt-1">Format: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, JPG, PNG (Maks. 10MB)</p>
          </div>
        </div>

        <div className="flex gap-3 justify-end pt-4 border-t">
          <button type="button" onClick={() => router.back()} className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">
            Batal
          </button>
          <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Simpan Dokumen
          </button>
        </div>
      </form>
    </div>
  );
}
