'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface Document {
  id: number;
  title: string;
  document_number: string;
  status: string;
  active_borrowings_count: number;
}

export default function CreateBorrowingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [form, setForm] = useState({
    document_id: '',
    purpose: '',
    borrowed_date: format(new Date(), 'yyyy-MM-dd'),
    due_date: '',
    condition_notes: '',
  });

  useEffect(() => {
    api.get('/documents?per_page=100&status=active')
      .then((res) => {
        const available = res.data.data.filter((d: Document) => d.active_borrowings_count === 0);
        setDocuments(available);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/borrowings', form);
      router.push('/borrowings');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      alert(error.response?.data?.message || 'Gagal mengajukan peminjaman');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-3 py-2 border rounded-lg text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500";
  const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
          <ArrowLeft className="h-5 w-5 text-gray-700 dark:text-gray-300" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Ajukan Peminjaman</h1>
          <p className="text-gray-600 dark:text-gray-400">Isi form untuk meminjam dokumen</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-800 p-6 space-y-6">
        <div>
          <label className={labelClass}>Dokumen *</label>
          <select
            required
            value={form.document_id}
            onChange={(e) => setForm({ ...form, document_id: e.target.value })}
            className={inputClass}
          >
            <option value="">Pilih Dokumen</option>
            {documents.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.title} ({doc.document_number})
              </option>
            ))}
          </select>
          {documents.length === 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Tidak ada dokumen yang tersedia untuk dipinjam</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Keperluan *</label>
          <textarea
            required
            value={form.purpose}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })}
            className={inputClass}
            rows={3}
            placeholder="Jelaskan keperluan peminjaman dokumen ini..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Tanggal Pinjam *</label>
            <input
              type="date"
              required
              value={form.borrowed_date}
              onChange={(e) => setForm({ ...form, borrowed_date: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Tanggal Kembali *</label>
            <input
              type="date"
              required
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              className={inputClass}
              min={form.borrowed_date}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Kondisi Dokumen Saat Diterima</label>
          <input
            type="text"
            value={form.condition_notes}
            onChange={(e) => setForm({ ...form, condition_notes: e.target.value })}
            className={inputClass}
            placeholder="Contoh: Baik, tidak ada kerusakan..."
          />
        </div>

        <div className="flex gap-3 justify-end pt-4 border-t dark:border-gray-800">
          <button type="button" onClick={() => router.back()} className="px-4 py-2 border dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300">
            Batal
          </button>
          <button type="submit" disabled={loading || documents.length === 0} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Ajukan Peminjaman
          </button>
        </div>
      </form>
    </div>
  );
}
