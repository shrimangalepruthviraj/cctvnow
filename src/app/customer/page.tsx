'use client';

import { CustomerPanel } from '@/components/CustomerPanel';
import { Navbar } from '@/components/Navbar';
import { RoleGuard } from '@/components/RoleGuard';
import { useAuthSession } from '@/lib/use-auth';
import { useCCTVStore } from '@/lib/use-cctv-store';

export default function CustomerPage() {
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
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        <RoleGuard
          session={session}
          loading={loading}
          allowedRoles={['customer', 'admin']}
          title="Customer Sign-In Required"
          description="Sign in with your Customer account (or Admin) to request a CCTV technician visit and track your Visit OTP."
        >
          <CustomerPanel
            snapshot={store.snapshot}
            defaultCustomerName={session?.name}
            defaultCustomerPhone={session?.phone}
            onCreateBooking={store.createBooking}
            onCancelBooking={(id) => store.updateStatus(id, 'cancelled')}
          />
        </RoleGuard>
      </main>
    </div>
  );
}
