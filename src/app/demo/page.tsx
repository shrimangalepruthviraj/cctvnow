'use client';

import { Radio } from 'lucide-react';
import { AdminPanel } from '@/components/AdminPanel';
import { CustomerPanel } from '@/components/CustomerPanel';
import { Navbar } from '@/components/Navbar';
import { TechnicianPanel } from '@/components/TechnicianPanel';
import { useCCTVStore } from '@/lib/use-cctv-store';

export default function LiveDemoPage() {
  const store = useCCTVStore();
  const onlineTechCount = store.snapshot.technicians.filter(
    (t) => t.isOnline
  ).length;
  const searchingCount = store.snapshot.requests.filter(
    (r) => r.status === 'searching'
  ).length;

  return (
    <div className="min-h-screen bg-[#070b14]">
      <Navbar
        onlineTechCount={onlineTechCount}
        searchingCount={searchingCount}
        visitFee={store.snapshot.config.visitFee}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Radio className="h-5 w-5 text-emerald-400 animate-pulse" />
            <div>
              <h1 className="text-sm font-bold text-white sm:text-base">
                CCTVNow Live 3-Way Simulator
              </h1>
              <p className="text-xs text-emerald-200/80">
                Submit a request on the left (Customer) → Pick it up in the middle
                (Technician in that area) → Watch it update live on the right
                (Admin).
              </p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-400/40 bg-slate-950/70 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            Real-Time Sync Active
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="xl:col-span-4 rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
            <CustomerPanel
              snapshot={store.snapshot}
              onCreateBooking={store.createBooking}
              onCancelBooking={(id) => store.updateStatus(id, 'cancelled')}
              compact
            />
          </section>

          <section className="xl:col-span-4 rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
            <TechnicianPanel
              snapshot={store.snapshot}
              onAcceptBooking={store.acceptBooking}
              onDeclineBooking={store.declineBooking}
              onUpdateStatus={store.updateStatus}
              onToggleOnline={store.toggleTechnician}
            />
          </section>

          <section className="xl:col-span-4 rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
            <AdminPanel
              snapshot={store.snapshot}
              onToggleTechnician={store.toggleTechnician}
              onAddTechnician={store.addTechnician}
              onUpdateConfig={store.updateConfig}
              onCancelBooking={(id) => store.updateStatus(id, 'cancelled')}
              onSimulateBooking={store.createBooking}
              onResetDemo={store.resetDemo}
              compact
            />
          </section>
        </div>
      </main>
    </div>
  );
}
