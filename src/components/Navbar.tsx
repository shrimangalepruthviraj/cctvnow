'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Camera,
  LayoutDashboard,
  Radio,
  ShieldCheck,
  Smartphone,
  Wrench,
} from 'lucide-react';

interface NavbarProps {
  onlineTechCount?: number;
  searchingCount?: number;
  visitFee?: number;
}

const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: Camera },
  { href: '/demo', label: 'Live 3-Way Demo', icon: Radio },
  { href: '/customer', label: 'Customer App', icon: Smartphone },
  { href: '/technician', label: 'Technician App', icon: Wrench },
  { href: '/admin', label: 'Admin Panel', icon: LayoutDashboard },
];

export function Navbar({
  onlineTechCount = 0,
  searchingCount = 0,
  visitFee = 250,
}: NavbarProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/20">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white">
                CCTVNow
              </span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                ₹{visitFee} Visit
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              On-Demand CCTV Technician Dispatch
            </p>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/25'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.href === '/technician' && searchingCount > 0 && (
                  <span
                    className={`ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                      active
                        ? 'bg-slate-950 text-emerald-400'
                        : 'bg-amber-500 text-slate-950 animate-pulse'
                    }`}
                  >
                    {searchingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <div className="flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1 text-xs text-slate-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{onlineTechCount} Techs Online</span>
          </div>
        </div>
      </div>
    </header>
  );
}
