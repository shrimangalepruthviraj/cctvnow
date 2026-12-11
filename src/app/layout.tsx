import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import './globals.css';

export const metadata: Metadata = {
  title: 'CCTVNow — On-Demand CCTV Technician Dispatch Platform',
  description:
    'Book verified CCTV installation & maintenance technicians in minutes. ₹250 flat visit fee, role-based access, live area dispatch, and admin control panel.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased selection:bg-emerald-100 selection:text-emerald-900">
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
