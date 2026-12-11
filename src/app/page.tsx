'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  IndianRupee,
  LayoutDashboard,
  Radio,
  ShieldCheck,
  Smartphone,
  Wrench,
  Zap,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { formatCurrency } from '@/lib/format';
import { useCCTVStore } from '@/lib/use-cctv-store';

export default function HomePage() {
  const { snapshot } = useCCTVStore();
  const onlineTechCount = snapshot.technicians.filter((t) => t.isOnline).length;
  const searchingCount = snapshot.requests.filter(
    (r) => r.status === 'searching'
  ).length;
  const completedCount = snapshot.requests.filter(
    (r) => r.status === 'completed'
  ).length;

  return (
    <div className="min-h-screen bg-[#070b14]">
      <Navbar
        onlineTechCount={onlineTechCount}
        searchingCount={searchingCount}
        visitFee={snapshot.config.visitFee}
      />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-[#0c1424] to-[#07131e] p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Zap className="h-3.5 w-3.5" />
                Live Interactive Demo • Ola / Uber for CCTV Services
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Verified CCTV Technicians at Your Door in{' '}
                <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                  Minutes.
                </span>
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Customers request a new CCTV installation or camera repair in
                their area. Nearby verified technicians get an instant pickup
                alert, verify the site visit via OTP, and earn{' '}
                <span className="font-bold text-emerald-300">
                  {formatCurrency(snapshot.config.visitFee)} per visit
                </span>{' '}
                — all monitored live in the Admin Panel.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-105"
                >
                  <Radio className="h-4 w-4" />
                  Launch Live 3-Way Demo
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/customer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:border-slate-600 hover:bg-slate-800"
                >
                  <Smartphone className="h-4 w-4 text-emerald-400" />
                  Open Customer App
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="text-xs text-slate-400">Flat Visit Fee</div>
                <div className="mt-1 flex items-center text-2xl font-extrabold text-emerald-400">
                  <IndianRupee className="h-5 w-5" />
                  {snapshot.config.visitFee}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Credited per OTP visit
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="text-xs text-slate-400">Online Techs</div>
                <div className="mt-1 text-2xl font-extrabold text-white">
                  {onlineTechCount}{' '}
                  <span className="text-sm font-normal text-slate-500">
                    / {snapshot.technicians.length}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-emerald-400">
                  Ready for pickup
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="text-xs text-slate-400">Active Zones</div>
                <div className="mt-1 text-2xl font-extrabold text-cyan-300">
                  {snapshot.config.areas.length}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Area-matched dispatch
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="text-xs text-slate-400">Completed Visits</div>
                <div className="mt-1 text-2xl font-extrabold text-white">
                  {completedCount}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Live across all panels
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Role Portals */}
        <section className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          <Link
            href="/customer"
            className="group rounded-2xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-emerald-500/50 hover:bg-slate-900"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Camera className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-white">
              1. Customer Booking App
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Select installation or repair, pick your area, view live radar
              matching, get technician ETA, and share 4-digit Visit OTP.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 group-hover:translate-x-0.5 transition">
              Open Customer App <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/technician"
            className="group rounded-2xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-cyan-500/50 hover:bg-slate-900"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
              <Wrench className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-white">
              2. Technician Partner App
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Toggle Online/Offline, receive instant area job pings, pick up
              orders first-come-first-served, verify OTP & earn{' '}
              {formatCurrency(snapshot.config.visitFee)}.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 group-hover:translate-x-0.5 transition">
              Open Technician App <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/admin"
            className="group rounded-2xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-violet-500/50 hover:bg-slate-900"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-white">
              3. Admin Control Panel
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Watch every booking live, manage technician fleet & area
              assignments, onboard new technicians, and adjust the ₹250 fee.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet-400 group-hover:translate-x-0.5 transition">
              Open Admin Panel <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </section>

        {/* How it works strip */}
        <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            End-to-End Dispatch Flow
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
            {[
              {
                step: '01',
                title: 'User Requests Visit',
                desc: 'Customer chooses CCTV install or repair and submits their area & address.',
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
                className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    STEP {item.step}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-slate-600" />
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
