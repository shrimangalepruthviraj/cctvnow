export type UserRole = 'customer' | 'technician' | 'admin';

export interface AuthSession {
  role: UserRole;
  name: string;
  phone?: string;
  email?: string;
  technicianId?: string;
  signedInAt: string;
}

export const SESSION_COOKIE_NAME = 'cctvnow_session';

export const DEMO_CREDENTIALS = {
  customer: {
    name: 'Rohan Deshpande',
    phone: '+91 98230 11223',
    otp: '1234',
  },
  technician: {
    pin: '2500',
  },
  admin: {
    email: 'admin@cctvnow.in',
    passcode: 'admin123',
  },
} as const;

export function encodeSessionCookie(session: AuthSession): string {
  const payload = JSON.stringify(session);
  return Buffer.from(payload, 'utf-8').toString('base64url');
}

export function decodeSessionCookie(raw: string | undefined | null): AuthSession | null {
  if (!raw) return null;
  try {
    const json = Buffer.from(raw, 'base64url').toString('utf-8');
    const parsed = JSON.parse(json) as AuthSession;
    if (
      parsed &&
      (parsed.role === 'customer' ||
        parsed.role === 'technician' ||
        parsed.role === 'admin') &&
      typeof parsed.name === 'string'
    ) {
      return parsed;
    }
  } catch {
    // Ignore malformed cookie
  }
  return null;
}

export function canAccessRoute(role: UserRole | null, required: UserRole[]): boolean {
  if (!role) return false;
  return required.includes(role);
}
