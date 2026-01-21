/* eslint-disable @typescript-eslint/no-explicit-any */
// Author: [ilyas], v1.0, 2026-01-21
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Layanan = {
  id: number;
  namaLayanan: string;
  waktuBerangkat: string;
  rute: string;
  biaya: number;
  stokKursi: number;
};

type Pemesanan = {
  id: number;
  layananId: number;
  jumlahTiket: number;
  totalHarga: number;
  status: 'pesan' | 'bayar' | 'batal';
  createdAt: string;
};

export default function PelangganPage() {
  const router = useRouter();

  // state yang sudah ada di kode asli
  const [layanan, setLayanan] = useState<Layanan[]>([]);
  const [selectedLayanan, setSelectedLayanan] = useState<Layanan | null>(null);
  const [jumlahTiket, setJumlahTiket] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [alert, setAlert] = useState<string | null>(null);
  const [alertType, setAlertType] = useState<'success' | 'error' | null>(null);

  // ✅ tambahan: state untuk riwayat
  const [riwayat, setRiwayat] = useState<Pemesanan[]>([]);
  const [loading, setLoading] = useState(true);

  const token =
    typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  // ambil layanan + riwayat tanpa mengubah struktur lain
  const fetchData = async () => {
    try {
      setLoading(true);

      const headers = token
        ? { Authorization: `Bearer ${token}` }
        : undefined;

      const [layananRes, pemesananRes] = await Promise.all([
        fetch('http://localhost:3001/layanan'),
        fetch('http://localhost:3001/pemesanan', { headers })
      ]);

      const layananJson: Layanan[] = await layananRes.json();
      setLayanan(layananJson);

      if (pemesananRes.ok) {
        const riwayatJson: Pemesanan[] = await pemesananRes.json();
        setRiwayat(riwayatJson);
      } else if (pemesananRes.status === 401) {
        setRiwayat([]);
      } else {
        const err = await pemesananRes.json();
        setAlertType('error');
        setAlert(err.message || 'Gagal memuat riwayat');
      }
    } catch (e: any) {
      setAlertType('error');
      setAlert(e.message || 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    router.push('/login');
  };

  const openModal = (layanan: Layanan) => {
    setSelectedLayanan(layanan);
    setJumlahTiket(1);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedLayanan(null);
  };

  const handlePesan = async () => {
    if (!selectedLayanan) return;

    try {
      const res = await fetch('http://localhost:3001/pemesanan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          layananId: selectedLayanan.id,
          jumlahTiket
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Gagal melakukan pemesanan');
      }

      setAlertType('success');
      setAlert('Pemesanan berhasil dibuat');

      // ✅ refresh riwayat & stok setelah pesan
      await fetchData();
      closeModal();
    } catch (err: any) {
      setAlertType('error');
      setAlert(err.message || 'Gagal melakukan pemesanan');
    }
  };

  const getStatusLabel = (status: Pemesanan['status']) => {
    if (status === 'pesan') return '⏳ Menunggu';
    if (status === 'bayar') return '✅ Pembayaran berhasil';
    return '❌ Dibatalkan';
  };

  const getStatusClass = (status: Pemesanan['status']) => {
    if (status === 'pesan')
      return 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40';
    if (status === 'bayar')
      return 'bg-green-500/20 text-green-300 border border-green-500/40';
    return 'bg-red-500/20 text-red-300 border border-red-500/40';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* NAVBAR ASLI MU */}
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🚌</span>
            <span className="text-lg font-semibold">
              Aplikasi Pemesanan Tiket Travel
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-300">Role: Pelanggan</span>
            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium hover:bg-red-500"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {alert && (
          <div
            className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
              alertType === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-red-500/40 bg-red-500/10 text-red-200'
            }`}
          >
            {alert}
          </div>
        )}

        {/* RIWAYAT PEMESANAN ANDA – layout asli tetap, hanya data yang sekarang dari backend */}
        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              📋 Riwayat Pemesanan Anda
            </h2>
          </div>

          {loading ? (
            <p className="py-4 text-sm text-slate-300">Memuat riwayat...</p>
          ) : riwayat.length === 0 ? (
            <p className="py-4 text-sm text-slate-300">
              Anda belum memiliki pemesanan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-900">
                  <tr>
                    <th className="px-4 py-2 text-left">ID</th>
                    <th className="px-4 py-2 text-left">Layanan</th>
                    <th className="px-4 py-2 text-left">Tiket</th>
                    <th className="px-4 py-2 text-left">Total</th>
                    <th className="px-4 py-2 text-left">Status</th>
                    <th className="px-4 py-2 text-left">Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {riwayat.map((p) => {
                    const layananDetail = layanan.find(
                      (l) => l.id === p.layananId
                    );
                    return (
                      <tr
                        key={p.id}
                        className="border-t border-slate-800 hover:bg-slate-900/70"
                      >
                        <td className="px-4 py-2 font-semibold">{p.id}</td>
                        <td className="px-4 py-2">
                          {layananDetail?.namaLayanan || 'N/A'}
                        </td>
                        <td className="px-4 py-2">{p.jumlahTiket}</td>
                        <td className="px-4 py-2 font-semibold">
                          Rp {p.totalHarga.toLocaleString('id-ID')}
                        </td>
                        <td className="px-4 py-2">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                              p.status
                            )}`}
                          >
                            {getStatusLabel(p.status)}
                          </span>
                        </td>
                        <td className="px-4 py-2">
                          {new Date(p.createdAt).toLocaleDateString('id-ID')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {riwayat.some((p) => p.status === 'pesan') && (
            <p className="mt-3 text-xs text-amber-300">
              💡 Hubungi kasir dan sebutkan ID Pemesanan untuk melakukan
              pembayaran.
            </p>
          )}
        </section>

        {/* LAYANAN TERSEDIA – ini dibiarkan seperti aslinya, hanya pakai openModal */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">🚌 Layanan Tersedia</h2>
          </div>

          {layanan.length === 0 ? (
            <p className="py-4 text-sm text-slate-300">
              Belum ada layanan tersedia.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-900">
                  <tr>
                    <th className="px-4 py-2 text-left">Nama</th>
                    <th className="px-4 py-2 text-left">Waktu</th>
                    <th className="px-4 py-2 text-left">Rute</th>
                    <th className="px-4 py-2 text-left">Biaya</th>
                    <th className="px-4 py-2 text-left">Stok</th>
                    <th className="px-4 py-2 text-left">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {layanan.map((l) => (
                    <tr
                      key={l.id}
                      className="border-t border-slate-800 hover:bg-slate-900/70"
                    >
                      <td className="px-4 py-2">{l.namaLayanan}</td>
                      <td className="px-4 py-2">
                        {new Date(l.waktuBerangkat).toLocaleString('id-ID')}
                      </td>
                      <td className="px-4 py-2">{l.rute}</td>
                      <td className="px-4 py-2">
                        Rp {l.biaya.toLocaleString('id-ID')}
                      </td>
                      <td className="px-4 py-2">{l.stokKursi}</td>
                      <td className="px-4 py-2">
                        <button
                          disabled={l.stokKursi <= 0}
                          onClick={() => openModal(l)}
                          className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-medium hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-600"
                        >
                          {l.stokKursi <= 0 ? 'Habis' : 'Pesan'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* MODAL PEMESANAN – tetap seperti punyamu, hanya memanggil handlePesan */}
      {showModal && selectedLayanan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-md rounded-xl bg-slate-900 p-5 shadow-xl">
            <h3 className="mb-3 text-lg font-semibold">Konfirmasi Pemesanan</h3>
            <p className="mb-1 text-sm text-slate-300">
              Layanan: {selectedLayanan.namaLayanan}
            </p>
            <p className="mb-1 text-sm text-slate-300">
              Waktu:{' '}
              {new Date(selectedLayanan.waktuBerangkat).toLocaleString(
                'id-ID'
              )}
            </p>
            <p className="mb-3 text-sm text-slate-300">
              Biaya per tiket: Rp{' '}
              {selectedLayanan.biaya.toLocaleString('id-ID')}
            </p>

            <label className="mb-2 block text-sm text-slate-200">
              Jumlah tiket
            </label>
            <input
              type="number"
              min={1}
              value={jumlahTiket}
              onChange={(e) => setJumlahTiket(Number(e.target.value))}
              className="mb-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />

            <div className="mb-4 text-sm text-slate-200">
              Total: Rp{' '}
              {(selectedLayanan.biaya * jumlahTiket).toLocaleString('id-ID')}
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={closeModal}
                className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                onClick={handlePesan}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium hover:bg-blue-500"
              >
                Konfirmasi Pesan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
