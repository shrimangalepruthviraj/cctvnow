import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import {
  AuthSession,
  decodeSessionCookie,
  DEMO_CREDENTIALS,
  encodeSessionCookie,
  SESSION_COOKIE_NAME,
  UserRole,
} from '@/lib/auth';
import { readServerStore } from '@/lib/server-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = decodeSessionCookie(raw);
  return NextResponse.json({ ok: true, session });
}

interface LoginBody {
  action?: 'login' | 'logout';
  role?: UserRole;
  name?: string;
  phone?: string;
  otp?: string;
  technicianId?: string;
  pin?: string;
  email?: string;
  passcode?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as LoginBody;

    if (body.action === 'logout') {
      const res = NextResponse.json({ ok: true, session: null });
      res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }

    const role = body.role;
    if (!role) {
      return NextResponse.json(
        { ok: false, error: 'Please select a role to sign in.' },
        { status: 400 }
      );
    }

    let session: AuthSession;

    if (role === 'customer') {
      const name = body.name?.trim();
      const phone = body.phone?.trim();
      const otp = body.otp?.trim();
      if (!name || !phone) {
        return NextResponse.json(
          { ok: false, error: 'Enter your name and mobile number.' },
          { status: 400 }
        );
      }
      if (otp !== DEMO_CREDENTIALS.customer.otp) {
        return NextResponse.json(
          {
            ok: false,
            error: `Invalid OTP. Use demo OTP ${DEMO_CREDENTIALS.customer.otp}.`,
          },
          { status: 401 }
        );
      }
      session = {
        role: 'customer',
        name,
        phone,
        signedInAt: new Date().toISOString(),
      };
    } else if (role === 'technician') {
      const pin = body.pin?.trim();
      const technicianId = body.technicianId?.trim();
      if (pin !== DEMO_CREDENTIALS.technician.pin) {
        return NextResponse.json(
          {
            ok: false,
            error: `Invalid Partner PIN. Use demo PIN ${DEMO_CREDENTIALS.technician.pin}.`,
          },
          { status: 401 }
        );
      }
      const store = await readServerStore();
      const tech =
        store.technicians.find((t) => t.id === technicianId) ??
        store.technicians[0];
      if (!tech) {
        return NextResponse.json(
          { ok: false, error: 'Technician account not found.' },
          { status: 404 }
        );
      }
      session = {
        role: 'technician',
        name: tech.name,
        phone: tech.phone,
        technicianId: tech.id,
        signedInAt: new Date().toISOString(),
      };
    } else if (role === 'admin') {
      const email = body.email?.trim().toLowerCase();
      const passcode = body.passcode?.trim();
      if (
        email !== DEMO_CREDENTIALS.admin.email ||
        passcode !== DEMO_CREDENTIALS.admin.passcode
      ) {
        return NextResponse.json(
          {
            ok: false,
            error: `Invalid admin credentials. Use ${DEMO_CREDENTIALS.admin.email} / ${DEMO_CREDENTIALS.admin.passcode}.`,
          },
          { status: 401 }
        );
      }
      session = {
        role: 'admin',
        name: 'Operations Admin',
        email,
        signedInAt: new Date().toISOString(),
      };
    } else {
      return NextResponse.json(
        { ok: false, error: 'Unsupported role.' },
        { status: 400 }
      );
    }

    const res = NextResponse.json({ ok: true, session });
    res.cookies.set(SESSION_COOKIE_NAME, encodeSessionCookie(session), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Login failed.',
      },
      { status: 500 }
    );
  }
}
