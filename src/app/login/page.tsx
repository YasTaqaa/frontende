/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

// Deskripsi: Halaman login untuk admin, kasir, dan pelanggan.
// Initial: Pengguna belum login.
// Final: Token dan role tersimpan di localStorage lalu diarahkan ke halaman sesuai role.
// Author: [ilyas], v1.0, 2026-01-21

import { FormEvent, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { API_URL } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/login`, { username, password });
      const { token, role } = res.data;

      localStorage.setItem('token', token);
      localStorage.setItem('role', role);

      if (role === 'admin') {
        router.push('/admin');
      } else if (role === 'kasir') {
        router.push('/kasir');
      } else {
        router.push('/pelanggan');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login gagal, periksa username/password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bg-gray-900 text-white min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md border border-gray-600 p-8 rounded-lg bg-gray-800">
        <h1 className="text-3xl font-bold mb-2 text-center">🚌 Login</h1>
        <p className="text-gray-400 text-center mb-6">Jasa Travel Purwokerto</p>

        {error && (
          <div className="bg-red-600 border border-red-700 text-white px-4 py-2 rounded mb-4">
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin / kasir / pelanggan"
              className="w-full bg-gray-700 border border-gray-600 text-white px-4 py-2 rounded focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-gray-700 border border-gray-600 text-white px-4 py-2 rounded focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 text-white font-semibold py-2 rounded transition"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          💡 Demo: <br />
          Admin: admin / 123456 <br />
          Kasir: kasir / 123456 <br />
          Pelanggan: pelanggan / 123456
        </p>
      </div>
    </main>
  );
}
