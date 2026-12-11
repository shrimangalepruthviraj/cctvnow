import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CCTVNow — On-Demand CCTV Technician Dispatch Platform',
  description:
    'Book verified CCTV installation & maintenance technicians in minutes. ₹250 flat visit fee, live area dispatch, technician pickup, and admin control panel.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#070b14] text-slate-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
