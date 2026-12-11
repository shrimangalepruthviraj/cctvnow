'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Camera,
  LayoutDashboard,
  LogIn,
  LogOut,
  Radio,
  ShieldCheck,
  Smartphone,
  UserCircle2,
  Wrench,
} from 'lucide-react';
import { AuthSession, UserRole } from '@/lib/auth';

interface NavbarProps {
  session?: AuthSession | null;
  onLogout?: () => Promise<void>;
  onlineTechCount?: number;
  searchingCount?: number;
  visitFee?: number;
}

const ROLE_BADGE: Record<UserRole, { label: string; style: string }> = {
  customer: {
    label: 'Customer',
    style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  technician: {
    label: 'Technician',
    style: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  admin: {
    label: 'Admin',
    style: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
};

export function Navbar({
  session,
  onLogout,
  onlineTechCount = 0,
  searchingCount = 0,
  visitFee = 250,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = (() => {
    if (!session) {
      return [
        { href: '/', label: 'Home', icon: Camera },
        { href: '/login?role=customer', label: 'Customer Booking', icon: Smartphone },
        { href: '/login?role=technician', label: 'Technician Partner', icon: Wrench },
        { href: '/login?role=admin', label: 'Admin Login', icon: LayoutDashboard },
      ];
    }
    if (session.role === 'customer') {
      return [
        { href: '/', label: 'Home', icon: Camera },
        { href: '/customer', label: 'My Bookings', icon: Smartphone },
      ];
    }
    if (session.role === 'technician') {
      return [
        { href: '/', label: 'Home', icon: Camera },
        { href: '/technician', label: 'Technician Dispatch', icon: Wrench },
      ];
    }
    return [
      { href: '/', label: 'Home', icon: Camera },
      { href: '/admin', label: 'Admin Panel', icon: LayoutDashboard },
      { href: '/demo', label: 'Live 3-Way Demo', icon: Radio },
      { href: '/customer', label: 'Customer View', icon: Smartphone },
      { href: '/technician', label: 'Technician View', icon: Wrench },
    ];
  })();

  const handleSignOut = async () => {
    if (onLogout) {
      await onLogout();
    }
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/20">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900">
                CCTVNow
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                ₹{visitFee} Visit
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              On-Demand CCTV Technician Dispatch
            </p>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const baseHref = item.href.split('?')[0];
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === baseHref && !item.href.includes('?');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.href === '/technician' && searchingCount > 0 && (
                  <span
                    className={`ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                      active
                        ? 'bg-white text-emerald-700'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {searchingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 lg:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>{onlineTechCount} Techs Online</span>
          </div>

          {session ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs">
                <UserCircle2 className="h-3.5 w-3.5 text-slate-500" />
                <span className="hidden font-semibold text-slate-800 sm:inline">
                  {session.name}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                    ROLE_BADGE[session.role].style
                  }`}
                >
                  {ROLE_BADGE[session.role].label}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
