'use client';

import { CustomerPanel } from '@/components/CustomerPanel';
import { Navbar } from '@/components/Navbar';
import { useCCTVStore } from '@/lib/use-cctv-store';

export default function CustomerPage() {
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
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        <CustomerPanel
          snapshot={store.snapshot}
          onCreateBooking={store.createBooking}
          onCancelBooking={(id) => store.updateStatus(id, 'cancelled')}
        />
      </main>
    </div>
  );
}
