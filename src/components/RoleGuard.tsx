'use client';

import Link from 'next/link';
import { ArrowRight, Lock, ShieldAlert } from 'lucide-react';
import { AuthSession, UserRole } from '@/lib/auth';

interface RoleGuardProps {
  session: AuthSession | null;
  loading: boolean;
  allowedRoles: UserRole[];
  title: string;
  description: string;
  children: React.ReactNode;
}

const ROLE_HOME: Record<UserRole, { href: string; label: string }> = {
  customer: { href: '/customer', label: 'Go to Customer App' },
  technician: { href: '/technician', label: 'Go to Technician App' },
  admin: { href: '/admin', label: 'Go to Admin Panel' },
};

export function RoleGuard({
  session,
  loading,
  allowedRoles,
  title,
  description,
  children,
}: RoleGuardProps) {
  if (loading) {
    return (
      <div className="mx-auto max-w-lg py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            Verifying role access...
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    const targetRole = allowedRoles[0] ?? 'customer';
    return (
      <div className="mx-auto max-w-lg py-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">{title}</h1>
          <p className="mt-2 text-sm text-slate-600">{description}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/login?role=${targetRole}`}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              Sign In to Continue
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(session.role)) {
    const home = ROLE_HOME[session.role];
    return (
      <div className="mx-auto max-w-lg py-12">
        <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Access Restricted for {session.role.toUpperCase()}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            You are signed in as{' '}
            <span className="font-semibold text-slate-900">{session.name}</span>{' '}
            ({session.role}). This section requires{' '}
            <span className="font-semibold text-slate-900">
              {allowedRoles.join(' or ')}
            </span>{' '}
            access.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={home.href}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {home.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/login?role=${allowedRoles[0]}`}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Switch Role Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
