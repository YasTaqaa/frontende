/* eslint-disable react-hooks/immutability */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

// Deskripsi: Dashboard Admin/Kasir untuk tambah, edit, hapus layanan.
// Initial: Admin belum bisa manage layanan.
// Final: Admin dapat add/edit/delete layanan dengan modal yang user-friendly.
// Author: [ilyas], v1.0, 2026-01-21

import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../../lib/api';
import { useRouter } from 'next/navigation';

type Layanan = {
  id: number;
  namaLayanan: string;
  waktuBerangkat: string;
  rute: string;
  biaya: number;
  stokKursi: number;
};

type ModalState = {
  isOpen: boolean;
  mode: 'add' | 'edit';
  data: Layanan | null;
};

export default function AdminPage() {
  const router = useRouter();
  const [layanan, setLayanan] = useState<Layanan[]>([]);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    mode: 'add',
    data: null
  });

  // Form state
  const [formData, setFormData] = useState({
    namaLayanan: '',
    waktuBerangkat: '',
    rute: '',
    biaya: '',
    stokKursi: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchLayanan(token);
  }, [router]);

  async function fetchLayanan(token: string) {
    try {
      const res = await axios.get(`${API_URL}/layanan`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLayanan(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengambil data layanan');
    }
  }

  function openAddModal() {
    setModal({ isOpen: true, mode: 'add', data: null });
    setFormData({
      namaLayanan: '',
      waktuBerangkat: '',
      rute: '',
      biaya: '',
      stokKursi: ''
    });
  }

  function openEditModal(layananData: Layanan) {
    const waktuFormatted = new Date(layananData.waktuBerangkat)
      .toISOString()
      .slice(0, 16);

    setModal({ isOpen: true, mode: 'edit', data: layananData });
    setFormData({
      namaLayanan: layananData.namaLayanan,
      waktuBerangkat: waktuFormatted,
      rute: layananData.rute,
      biaya: String(layananData.biaya),
      stokKursi: String(layananData.stokKursi)
    });
  }

  function closeModal() {
    setModal({ isOpen: false, mode: 'add', data: null });
  }

  async function handleSaveLayanan(e: React.FormEvent) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;

    setError('');
    setSuccessMessage('');

    try {
      const payload = {
        namaLayanan: formData.namaLayanan,
        waktuBerangkat: formData.waktuBerangkat,
        rute: formData.rute,
        biaya: Number(formData.biaya),
        stokKursi: Number(formData.stokKursi)
      };

      if (modal.mode === 'add') {
        await axios.post(`${API_URL}/layanan`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccessMessage('✓ Layanan berhasil ditambahkan!');
      } else if (modal.mode === 'edit' && modal.data) {
        await axios.put(`${API_URL}/layanan/${modal.data.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccessMessage('✓ Layanan berhasil diperbarui!');
      }

      closeModal();
      fetchLayanan(token);
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menyimpan layanan');
    }
  }

  async function handleDeleteLayanan(id: number) {
    if (!confirm('Yakin ingin menghapus layanan ini?')) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    setError('');
    try {
      await axios.delete(`${API_URL}/layanan/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMessage('✓ Layanan berhasil dihapus!');
      fetchLayanan(token);
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menghapus layanan');
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    router.push('/login');
  }

  return (
    <main className="p-4 space-y-4 bg-gray-900 text-white min-h-screen">
      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Dashboard Admin</h1>
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </header>

      {/* Alert Messages */}
      {error && (
        <div className="bg-red-600 border border-red-700 text-white px-4 py-2 rounded">
          ❌ {error}
        </div>
      )}
      {successMessage && (
        <div className="bg-green-600 border border-green-700 text-white px-4 py-2 rounded">
          {successMessage}
        </div>
      )}

      {/* Section: Tambah Layanan */}
      <section className="border border-gray-600 p-4 rounded-lg">
        <h2 className="text-lg font-bold mb-4">Tambah Layanan</h2>
        <button
          onClick={openAddModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold"
        >
          + Tambah Layanan Baru
        </button>
      </section>

      {/* Section: Daftar Layanan */}
      <section className="border border-gray-600 p-4 rounded-lg">
        <h2 className="text-lg font-bold mb-4">Daftar Layanan</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-800">
                <th className="border border-gray-600 px-3 py-2">ID</th>
                <th className="border border-gray-600 px-3 py-2">Nama</th>
                <th className="border border-gray-600 px-3 py-2">Waktu 🕐</th>
                <th className="border border-gray-600 px-3 py-2">Rute</th>
                <th className="border border-gray-600 px-3 py-2">Biaya</th>
                <th className="border border-gray-600 px-3 py-2">Stok</th>
                <th className="border border-gray-600 px-3 py-2">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {layanan.map((l) => (
                <tr key={l.id} className="hover:bg-gray-800">
                  <td className="border border-gray-600 px-3 py-2">{l.id}</td>
                  <td className="border border-gray-600 px-3 py-2">
                    {l.namaLayanan}
                  </td>
                  <td className="border border-gray-600 px-3 py-2">
                    {new Date(l.waktuBerangkat).toLocaleString('id-ID')}
                  </td>
                  <td className="border border-gray-600 px-3 py-2">{l.rute}</td>
                  <td className="border border-gray-600 px-3 py-2">
                    Rp {l.biaya.toLocaleString()}
                  </td>
                  <td className="border border-gray-600 px-3 py-2">{l.stokKursi}</td>
                  <td className="border border-gray-600 px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(l)}
                        className="bg-yellow-600 hover:bg-yellow-700 text-white px-2 py-1 rounded text-xs font-semibold"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteLayanan(l.id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-xs font-semibold"
                      >
                        🗑️ Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal: Add/Edit Layanan */}
      {modal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 border border-gray-600 p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {modal.mode === 'add' ? '➕ Tambah Layanan' : '✏️ Edit Layanan'}
            </h2>

            <form onSubmit={handleSaveLayanan} className="space-y-3">
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Nama Layanan
                </label>
                <input
                  type="text"
                  required
                  value={formData.namaLayanan}
                  onChange={(e) =>
                    setFormData({ ...formData, namaLayanan: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded"
                  placeholder="Purwokerto - Jakarta"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Waktu Berangkat 🕐
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formData.waktuBerangkat}
                  onChange={(e) =>
                    setFormData({ ...formData, waktuBerangkat: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Rute</label>
                <input
                  type="text"
                  required
                  value={formData.rute}
                  onChange={(e) =>
                    setFormData({ ...formData, rute: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded"
                  placeholder="Purwokerto - Jakarta"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Biaya (Rp)
                </label>
                <input
                  type="number"
                  required
                  value={formData.biaya}
                  onChange={(e) =>
                    setFormData({ ...formData, biaya: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded"
                  placeholder="250000"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Stok Kursi
                </label>
                <input
                  type="number"
                  required
                  value={formData.stokKursi}
                  onChange={(e) =>
                    setFormData({ ...formData, stokKursi: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded"
                  placeholder="50"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold"
                >
                  {modal.mode === 'add' ? 'Tambah' : 'Simpan Perubahan'}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-semibold"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
