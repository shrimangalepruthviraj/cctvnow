'use client';

import { Radio } from 'lucide-react';
import { AdminPanel } from '@/components/AdminPanel';
import { CustomerPanel } from '@/components/CustomerPanel';
import { Navbar } from '@/components/Navbar';
import { RoleGuard } from '@/components/RoleGuard';
import { TechnicianPanel } from '@/components/TechnicianPanel';
import { useAuthSession } from '@/lib/use-auth';
import { useCCTVStore } from '@/lib/use-cctv-store';

export default function LiveDemoPage() {
  const store = useCCTVStore();
  const { session, loading, logout } = useAuthSession();

  const onlineTechCount = store.snapshot.technicians.filter(
    (t) => t.isOnline
  ).length;
  const searchingCount = store.snapshot.requests.filter(
    (r) => r.status === 'searching'
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        session={session}
        onLogout={logout}
        onlineTechCount={onlineTechCount}
        searchingCount={searchingCount}
        visitFee={store.snapshot.config.visitFee}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        <RoleGuard
          session={session}
          loading={loading}
          allowedRoles={['admin']}
          title="Admin Sign-In Required for 3-Way Simulator"
          description="The Live 3-Way Simulator controls Customer, Technician, and Admin views together and is restricted to Admin accounts."
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Radio className="h-5 w-5 text-emerald-600 animate-pulse" />
              <div>
                <h1 className="text-sm font-bold text-slate-900 sm:text-base">
                  CCTVNow Live 3-Way Simulator
                </h1>
                <p className="text-xs text-emerald-800">
                  Submit a request on the left (Customer) → Pick it up in the
                  middle (Technician in that area) → Watch it update live on the
                  right (Admin).
                </p>
              </div>
            </div>
            <span className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-[11px] font-semibold text-emerald-700 shadow-xs">
              Real-Time Sync Active
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <section className="xl:col-span-4 rounded-3xl border border-slate-200 bg-slate-100/70 p-4">
              <CustomerPanel
                snapshot={store.snapshot}
                onCreateBooking={store.createBooking}
                onCancelBooking={(id) => store.updateStatus(id, 'cancelled')}
                compact
              />
            </section>

            <section className="xl:col-span-4 rounded-3xl border border-slate-200 bg-slate-100/70 p-4">
              <TechnicianPanel
                snapshot={store.snapshot}
                onAcceptBooking={store.acceptBooking}
                onDeclineBooking={store.declineBooking}
                onUpdateStatus={store.updateStatus}
                onToggleOnline={store.toggleTechnician}
              />
            </section>

            <section className="xl:col-span-4 rounded-3xl border border-slate-200 bg-slate-100/70 p-4">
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
        </RoleGuard>
      </main>
    </div>
  );
}
