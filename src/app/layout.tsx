// frontend/app/layout.tsx
import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Travel Ujikom',
  description: 'Aplikasi pemesanan tiket travel'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-slate-100">
        {children}
      </body>
    </html>
  );
}
