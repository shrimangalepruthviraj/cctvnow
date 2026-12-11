'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  KeyRound,
  LayoutDashboard,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Smartphone,
  User,
  Wrench,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { DEMO_CREDENTIALS, UserRole } from '@/lib/auth';
import { useAuthSession } from '@/lib/use-auth';
import { useCCTVStore } from '@/lib/use-cctv-store';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { session, login, logout } = useAuthSession();
  const { snapshot } = useCCTVStore();

  const initialRoleParam = searchParams.get('role');
  const initialRole: UserRole =
    initialRoleParam === 'technician' || initialRoleParam === 'admin'
      ? initialRoleParam
      : 'customer';

  const [role, setRole] = useState<UserRole>(initialRole);
  const [customerName, setCustomerName] = useState<string>(
    DEMO_CREDENTIALS.customer.name
  );
  const [customerPhone, setCustomerPhone] = useState<string>(
    DEMO_CREDENTIALS.customer.phone
  );
  const [customerOtp, setCustomerOtp] = useState<string>(
    DEMO_CREDENTIALS.customer.otp
  );
  const [technicianId, setTechnicianId] = useState<string>(
    snapshot.technicians[0]?.id ?? 'tech-1'
  );
  const [techPin, setTechPin] = useState<string>(DEMO_CREDENTIALS.technician.pin);
  const [adminEmail, setAdminEmail] = useState<string>(DEMO_CREDENTIALS.admin.email);
  const [adminPasscode, setAdminPasscode] = useState<string>(
    DEMO_CREDENTIALS.admin.passcode
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (
      initialRoleParam === 'customer' ||
      initialRoleParam === 'technician' ||
      initialRoleParam === 'admin'
    ) {
      setRole(initialRoleParam);
    }
  }, [initialRoleParam]);

  const onlineTechCount = snapshot.technicians.filter((t) => t.isOnline).length;
  const searchingCount = snapshot.requests.filter(
    (r) => r.status === 'searching'
  ).length;

  const navigateForRole = (targetRole: UserRole) => {
    if (targetRole === 'customer') router.push('/customer');
    else if (targetRole === 'technician') router.push('/technician');
    else router.push('/admin');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res =
        role === 'customer'
          ? await login({
              role: 'customer',
              name: customerName,
              phone: customerPhone,
              otp: customerOtp,
            })
          : role === 'technician'
          ? await login({
              role: 'technician',
              technicianId,
              pin: techPin,
            })
          : await login({
              role: 'admin',
              email: adminEmail,
              passcode: adminPasscode,
            });

      if (!res.ok) {
        setError(res.error ?? 'Sign-in failed.');
        return;
      }
      navigateForRole(role);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        session={session}
        onLogout={logout}
        onlineTechCount={onlineTechCount}
        searchingCount={searchingCount}
        visitFee={snapshot.config.visitFee}
      />

      <main className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
              Role-Based Portal Sign In
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Each account only accesses its authorized CCTVNow workspace.
            </p>
          </div>

          {/* Role Selector Tabs */}
          <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1.5">
            {(
              [
                { id: 'customer', label: 'Customer', icon: Smartphone },
                { id: 'technician', label: 'Technician', icon: Wrench },
                { id: 'admin', label: 'Admin', icon: LayoutDashboard },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = role === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setRole(tab.id);
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {role === 'customer' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Verification OTP (Demo: {DEMO_CREDENTIALS.customer.otp})
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={customerOtp}
                      onChange={(e) => setCustomerOtp(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 font-mono text-sm text-slate-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </>
            )}

            {role === 'technician' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Technician Partner Profile
                  </label>
                  <select
                    value={technicianId}
                    onChange={(e) => setTechnicianId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500"
                  >
                    {snapshot.technicians.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} — {t.areas.join(', ')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Partner PIN (Demo: {DEMO_CREDENTIALS.technician.pin})
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={techPin}
                      onChange={(e) => setTechPin(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 font-mono text-sm text-slate-900 outline-none focus:border-sky-500"
                    />
                  </div>
                </div>
              </>
            )}

            {role === 'admin' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Admin Passcode
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={adminPasscode}
                      onChange={(e) => setAdminPasscode(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : `Sign In as ${role.toUpperCase()}`}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Demo credentials guide */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1.5">
            <div className="font-bold text-slate-800">Demo Access Credentials</div>
            <div>
              • <span className="font-semibold text-slate-800">Customer:</span> Any
              name/phone + OTP <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200 font-mono">1234</code>
            </div>
            <div>
              • <span className="font-semibold text-slate-800">Technician:</span> Select
              partner + PIN <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200 font-mono">2500</code>
            </div>
            <div>
              • <span className="font-semibold text-slate-800">Admin:</span>{' '}
              <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200 font-mono">admin@cctvnow.in</code>{' '}
              /{' '}
              <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200 font-mono">admin123</code>{' '}
              (unlocks Admin Panel &amp; 3-Way Simulator)
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Loading sign-in...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
