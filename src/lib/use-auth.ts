'use client';

import { useCallback, useEffect, useState } from 'react';
import { AuthSession, UserRole } from '@/lib/auth';

export type LoginPayload =
  | { role: 'customer'; name: string; phone: string; otp: string }
  | { role: 'technician'; technicianId: string; pin: string }
  | { role: 'admin'; email: string; passcode: string };

export function useAuthSession() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/auth', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { ok?: boolean; session?: AuthSession | null };
      setSession(data.session ?? null);
    } catch {
      // Ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (payload: LoginPayload) => {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', ...payload }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      session?: AuthSession;
      error?: string;
    };
    if (res.ok && data.ok && data.session) {
      setSession(data.session);
      return { ok: true, session: data.session };
    }
    return { ok: false, error: data.error ?? 'Sign-in failed.' };
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    });
    setSession(null);
  }, []);

  const hasRole = useCallback(
    (allowed: UserRole[]) => Boolean(session && allowed.includes(session.role)),
    [session]
  );

  return {
    session,
    loading,
    login,
    logout,
    refresh,
    hasRole,
  };
}
