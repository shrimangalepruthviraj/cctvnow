'use client';

import { AdminPanel } from '@/components/AdminPanel';
import { Navbar } from '@/components/Navbar';
import { useCCTVStore } from '@/lib/use-cctv-store';

export default function AdminPage() {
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
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <AdminPanel
          snapshot={store.snapshot}
          onToggleTechnician={store.toggleTechnician}
          onAddTechnician={store.addTechnician}
          onUpdateConfig={store.updateConfig}
          onCancelBooking={(id) => store.updateStatus(id, 'cancelled')}
          onSimulateBooking={store.createBooking}
          onResetDemo={store.resetDemo}
        />
      </main>
    </div>
  );
}
