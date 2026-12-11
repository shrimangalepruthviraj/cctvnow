'use client';

import { Navbar } from '@/components/Navbar';
import { TechnicianPanel } from '@/components/TechnicianPanel';
import { useCCTVStore } from '@/lib/use-cctv-store';

export default function TechnicianPage() {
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
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <TechnicianPanel
          snapshot={store.snapshot}
          onAcceptBooking={store.acceptBooking}
          onDeclineBooking={store.declineBooking}
          onUpdateStatus={store.updateStatus}
          onToggleOnline={store.toggleTechnician}
        />
      </main>
    </div>
  );
}
