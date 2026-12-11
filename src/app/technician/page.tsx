'use client';

import { Navbar } from '@/components/Navbar';
import { RoleGuard } from '@/components/RoleGuard';
import { TechnicianPanel } from '@/components/TechnicianPanel';
import { useAuthSession } from '@/lib/use-auth';
import { useCCTVStore } from '@/lib/use-cctv-store';

export default function TechnicianPage() {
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
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <RoleGuard
          session={session}
          loading={loading}
          allowedRoles={['technician', 'admin']}
          title="Technician Partner Sign-In Required"
          description="Only verified CCTV Technician partners (or Admin) can view incoming area alerts, pick up jobs, and collect ₹250 visit payouts."
        >
          <TechnicianPanel
            snapshot={store.snapshot}
            lockedTechnicianId={
              session?.role === 'technician' ? session.technicianId : undefined
            }
            onAcceptBooking={store.acceptBooking}
            onDeclineBooking={store.declineBooking}
            onUpdateStatus={store.updateStatus}
            onToggleOnline={store.toggleTechnician}
          />
        </RoleGuard>
      </main>
    </div>
  );
}
