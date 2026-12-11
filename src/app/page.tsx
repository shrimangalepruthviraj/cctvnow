'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  IndianRupee,
  LayoutDashboard,
  Lock,
  Radio,
  ShieldCheck,
  Smartphone,
  Wrench,
  Zap,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { formatCurrency } from '@/lib/format';
import { useAuthSession } from '@/lib/use-auth';
import { useCCTVStore } from '@/lib/use-cctv-store';

export default function HomePage() {
  const { snapshot } = useCCTVStore();
  const { session, logout } = useAuthSession();

  const onlineTechCount = snapshot.technicians.filter((t) => t.isOnline).length;
  const searchingCount = snapshot.requests.filter(
    (r) => r.status === 'searching'
  ).length;
  const completedCount = snapshot.requests.filter(
    (r) => r.status === 'completed'
  ).length;

  const customerHref =
    session?.role === 'customer' || session?.role === 'admin'
      ? '/customer'
      : '/login?role=customer';
  const techHref =
    session?.role === 'technician' || session?.role === 'admin'
      ? '/technician'
      : '/login?role=technician';
  const adminHref =
    session?.role === 'admin' ? '/admin' : '/login?role=admin';
  const demoHref =
    session?.role === 'admin' ? '/demo' : '/login?role=admin';

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        session={session}
        onLogout={logout}
        onlineTechCount={onlineTechCount}
        searchingCount={searchingCount}
        visitFee={snapshot.config.visitFee}
      />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        {/* Bright Clean Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-100/70 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sky-100/70 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <Zap className="h-3.5 w-3.5" />
                On-Demand CCTV Installation &amp; Maintenance
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Verified CCTV Technicians at Your Door in{' '}
                <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  Minutes.
                </span>
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Customers book an installation or camera repair in their area.
                Nearby verified technicians get an instant pickup ping, verify
                the site visit via OTP, and earn{' '}
                <span className="font-bold text-emerald-700">
                  {formatCurrency(snapshot.config.visitFee)} per visit
                </span>{' '}
                — with clean role-based access for Customers, Technicians, and
                Admin.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={customerHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <Smartphone className="h-4 w-4" />
                  Book CCTV Technician
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={demoHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Radio className="h-4 w-4 text-indigo-600" />
                  Admin 3-Way Simulator
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-xs font-medium text-slate-500">
                  Flat Visit Fee
                </div>
                <div className="mt-1 flex items-center text-2xl font-extrabold text-emerald-600">
                  <IndianRupee className="h-5 w-5" />
                  {snapshot.config.visitFee}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Credited per OTP visit
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-xs font-medium text-slate-500">
                  Online Techs
                </div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900">
                  {onlineTechCount}{' '}
                  <span className="text-sm font-normal text-slate-400">
                    / {snapshot.technicians.length}
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-medium text-emerald-600">
                  Ready for pickup
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-xs font-medium text-slate-500">
                  Active Zones
                </div>
                <div className="mt-1 text-2xl font-extrabold text-sky-600">
                  {snapshot.config.areas.length}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Area-matched dispatch
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-xs font-medium text-slate-500">
                  Completed Visits
                </div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900">
                  {completedCount}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  OTP verified payouts
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Role-Based Portals */}
        <section className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          <Link
            href={customerHref}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Camera className="h-5 w-5" />
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                <Lock className="h-2.5 w-2.5" />
                Customer Role
              </span>
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              1. Customer Booking App
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Select installation or repair, pick your area, view live radar
              matching, get technician ETA, and share 4-digit Visit OTP.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-600 group-hover:translate-x-0.5 transition">
              {session?.role === 'customer' || session?.role === 'admin'
                ? 'Open Customer App'
                : 'Sign In as Customer'}{' '}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href={techHref}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <Wrench className="h-5 w-5" />
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-sky-700">
                <Lock className="h-2.5 w-2.5" />
                Partner Role
              </span>
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              2. Technician Partner App
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Toggle Online/Offline, receive area job pings, pick up orders
              first-come-first-served, verify OTP &amp; earn{' '}
              {formatCurrency(snapshot.config.visitFee)}.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-sky-600 group-hover:translate-x-0.5 transition">
              {session?.role === 'technician' || session?.role === 'admin'
                ? 'Open Technician App'
                : 'Sign In as Technician'}{' '}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href={adminHref}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <LayoutDashboard className="h-5 w-5" />
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                <Lock className="h-2.5 w-2.5" />
                Admin Only
              </span>
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              3. Admin Control Panel
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Watch every booking live, manage technician fleet &amp; area
              assignments, onboard new technicians, and adjust the ₹250 fee.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 group-hover:translate-x-0.5 transition">
              {session?.role === 'admin'
                ? 'Open Admin Panel'
                : 'Sign In as Admin'}{' '}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </section>

        {/* How it works strip */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            End-to-End Dispatch Flow
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
            {[
              {
                step: '01',
                title: 'User Requests Visit',
                desc: 'Customer signs in, picks CCTV install or repair, and submits area & address.',
              },
              {
                step: '02',
                title: 'Area Alert Broadcast',
                desc: 'All online technicians mapped to that area receive an instant job ping.',
              },
              {
                step: '03',
                title: 'First Tech Picks Up',
                desc: 'First technician to tap Accept locks the order and gets customer details.',
              },
              {
                step: '04',
                title: 'OTP Visit & ₹250 Paid',
                desc: 'Technician completes visit with 4-digit OTP and ₹250 credits to wallet.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-600">
                    STEP {item.step}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-slate-400" />
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
