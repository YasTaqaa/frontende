/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

// Deskripsi: Halaman kasir untuk proses pembayaran pemesanan.
// Initial: Kasir belum bisa memproses pembayaran.
// Final: Kasir dapat input ID pemesanan dan jumlah bayar, lalu proses transaksi pembayaran.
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

export default function KasirPage() {
  const router = useRouter();
  const [layanan, setLayanan] = useState<Layanan[]>([]);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [idPemesanan, setIdPemesanan] = useState('');
  const [jumlahBayar, setJumlahBayar] = useState('');
  const [loading, setLoading] = useState(false);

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

  async function handleBayarPemesanan(e: React.FormEvent) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token || !idPemesanan || !jumlahBayar) {
      setError('ID Pemesanan dan Jumlah Bayar harus diisi');
      return;
    }

    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const res = await axios.post(
        `${API_URL}/pembayaran`,
        {
          pemesananId: Number(idPemesanan),
          jumlahBayar: Number(jumlahBayar)
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccessMessage(
        `✅ Pembayaran berhasil!\nTransaksi ID: ${res.data.transaksi.id}\nPemesanan ID: ${idPemesanan}`
      );
      setIdPemesanan('');
      setJumlahBayar('');

      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memproses pembayaran');
    } finally {
      setLoading(false);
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
        <h1 className="text-2xl font-bold">💳 Dashboard Kasir</h1>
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
        <div className="bg-green-600 border border-green-700 text-white px-4 py-2 rounded whitespace-pre-line">
          {successMessage}
        </div>
      )}

      {/* Section: Proses Pembayaran */}
      <section className="border border-gray-600 p-4 rounded-lg bg-gray-800">
        <h2 className="text-lg font-bold mb-4">💰 Proses Pembayaran Pemesanan</h2>
        <form onSubmit={handleBayarPemesanan} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold mb-1">ID Pemesanan</label>
              <input
                type="number"
                value={idPemesanan}
                onChange={(e) => setIdPemesanan(e.target.value)}
                placeholder="ID Pemesanan"
                className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">Jumlah Bayar</label>
              <input
                type="number"
                value={jumlahBayar}
                onChange={(e) => setJumlahBayar(e.target.value)}
                placeholder="Jumlah Bayar"
                className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded focus:outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-500 text-white px-4 py-2 rounded font-semibold"
          >
            {loading ? '⏳ Memproses...' : '✅ Bayar'}
          </button>
        </form>
      </section>

      {/* Section: Daftar Layanan */}
      <section className="border border-gray-600 p-4 rounded-lg bg-gray-800">
        <h2 className="text-lg font-bold mb-4">📋 Daftar Layanan</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-700">
                <th className="border border-gray-600 px-3 py-2">ID</th>
                <th className="border border-gray-600 px-3 py-2">Nama</th>
                <th className="border border-gray-600 px-3 py-2">Waktu 🕐</th>
                <th className="border border-gray-600 px-3 py-2">Rute</th>
                <th className="border border-gray-600 px-3 py-2">Biaya</th>
                <th className="border border-gray-600 px-3 py-2">Stok</th>
              </tr>
            </thead>
            <tbody>
              {layanan.map((l) => (
                <tr key={l.id} className="hover:bg-gray-700">
                  <td className="border border-gray-600 px-3 py-2">{l.id}</td>
                  <td className="border border-gray-600 px-3 py-2">{l.namaLayanan}</td>
                  <td className="border border-gray-600 px-3 py-2">
                    {new Date(l.waktuBerangkat).toLocaleString('id-ID')}
                  </td>
                  <td className="border border-gray-600 px-3 py-2">{l.rute}</td>
                  <td className="border border-gray-600 px-3 py-2">
                    Rp {l.biaya.toLocaleString()}
                  </td>
                  <td className="border border-gray-600 px-3 py-2">{l.stokKursi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
