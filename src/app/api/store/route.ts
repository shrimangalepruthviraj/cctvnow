import { metric } from '@vercel/functions';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { AuthSession, decodeSessionCookie, SESSION_COOKIE_NAME } from '@/lib/auth';
import { readServerStore, writeServerStore } from '@/lib/server-store';
import {
  acceptBooking,
  addTechnician,
  createBooking,
  declineBooking,
  resetDemoSnapshot,
  toggleTechnicianOnline,
  updateBookingStatus,
  updatePlatformConfig,
} from '@/lib/store-engine';
import { RequestStatus, ServiceCategory, StoreSnapshot } from '@/types/cctv';

export const dynamic = 'force-dynamic';

export async function GET() {
  const snapshot = await readServerStore();
  return NextResponse.json({ ok: true, snapshot });
}

type StoreActionPayload =
  | {
      action: 'create_booking';
      payload: {
        customerName: string;
        customerPhone: string;
        area: string;
        address: string;
        landmark?: string;
        serviceCategory: ServiceCategory;
        cameraCount: number;
        issueDescription: string;
      };
    }
  | {
      action: 'accept_booking';
      payload: { requestId: string; technicianId: string };
    }
  | {
      action: 'decline_booking';
      payload: { requestId: string; technicianId: string };
    }
  | {
      action: 'update_status';
      payload: { requestId: string; status: RequestStatus; otp?: string };
    }
  | {
      action: 'toggle_technician';
      payload: { technicianId: string; isOnline?: boolean };
    }
  | {
      action: 'add_technician';
      payload: {
        name: string;
        phone: string;
        areas: string[];
        experienceYears: number;
        specialty: string;
      };
    }
  | {
      action: 'update_config';
      payload: { visitFee?: number; areas?: string[] };
    }
  | {
      action: 'sync_snapshot';
      payload: { snapshot: StoreSnapshot };
    }
  | {
      action: 'reset_demo';
      payload?: Record<string, never>;
    };

function authorizeAction(
  session: AuthSession | null,
  body: StoreActionPayload
): string | null {
  if (!session) {
    return 'Authentication required. Please sign in to continue.';
  }
  if (session.role === 'admin') return null;

  switch (body.action) {
    case 'create_booking':
      return session.role === 'customer'
        ? null
        : 'Only customers or admins can submit visit requests.';
    case 'accept_booking':
    case 'decline_booking':
      if (session.role !== 'technician') {
        return 'Only verified technicians can pick up or skip orders.';
      }
      if (session.technicianId && body.payload.technicianId !== session.technicianId) {
        return 'You can only act on behalf of your signed-in technician profile.';
      }
      return null;
    case 'update_status':
      if (body.payload.status === 'cancelled') {
        return session.role === 'customer'
          ? null
          : 'Only customers or admins can cancel a visit request.';
      }
      return session.role === 'technician'
        ? null
        : 'Only technicians or admins can update visit progress.';
    case 'toggle_technician':
      if (session.role !== 'technician') {
        return 'Only technicians or admins can change duty status.';
      }
      if (session.technicianId && body.payload.technicianId !== session.technicianId) {
        return 'You can only toggle your own duty status.';
      }
      return null;
    case 'sync_snapshot':
      return null;
    case 'add_technician':
    case 'update_config':
    case 'reset_demo':
      return 'Admin access required for this operation.';
    default:
      return 'Unauthorized action.';
  }
}

export async function POST(req: NextRequest) {
  const startedAt = performance.now();
  let actionName = 'unknown';

  try {
    const cookieStore = await cookies();
    const session = decodeSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    const body = (await req.json()) as StoreActionPayload;
    actionName = body?.action ?? 'unknown';

    const authError = authorizeAction(session, body);
    if (authError) {
      metric('cctvnow.store.action', 1, { action: actionName, outcome: 'unauthorized' });
      return NextResponse.json(
        { ok: false, error: authError },
        { status: session ? 403 : 401 }
      );
    }

    const current = await readServerStore();
    let resultSnapshot = current;
    let errorMessage: string | undefined;
    let extra: Record<string, unknown> = {};

    switch (body.action) {
      case 'create_booking': {
        const res = createBooking(current, body.payload);
        resultSnapshot = res.snapshot;
        errorMessage = res.error;
        extra = { request: res.request };
        break;
      }
      case 'accept_booking': {
        const res = acceptBooking(
          current,
          body.payload.requestId,
          body.payload.technicianId
        );
        resultSnapshot = res.snapshot;
        errorMessage = res.error;
        extra = { request: res.request };
        break;
      }
      case 'decline_booking': {
        const res = declineBooking(
          current,
          body.payload.requestId,
          body.payload.technicianId
        );
        resultSnapshot = res.snapshot;
        errorMessage = res.error;
        extra = { request: res.request };
        break;
      }
      case 'update_status': {
        const res = updateBookingStatus(
          current,
          body.payload.requestId,
          body.payload.status,
          body.payload.otp
        );
        resultSnapshot = res.snapshot;
        errorMessage = res.error;
        extra = { request: res.request };
        break;
      }
      case 'toggle_technician': {
        const res = toggleTechnicianOnline(
          current,
          body.payload.technicianId,
          body.payload.isOnline
        );
        resultSnapshot = res.snapshot;
        errorMessage = res.error;
        extra = { technician: res.technician };
        break;
      }
      case 'add_technician': {
        const res = addTechnician(current, body.payload);
        resultSnapshot = res.snapshot;
        errorMessage = res.error;
        extra = { technician: res.technician };
        break;
      }
      case 'update_config': {
        const res = updatePlatformConfig(current, body.payload);
        resultSnapshot = res.snapshot;
        errorMessage = res.error;
        break;
      }
      case 'sync_snapshot': {
        if (
          body.payload?.snapshot &&
          Array.isArray(body.payload.snapshot.requests) &&
          Array.isArray(body.payload.snapshot.technicians)
        ) {
          resultSnapshot = body.payload.snapshot;
        }
        break;
      }
      case 'reset_demo': {
        resultSnapshot = resetDemoSnapshot();
        break;
      }
      default: {
        metric('cctvnow.store.action', 1, { action: actionName, outcome: 'invalid' });
        return NextResponse.json(
          { ok: false, error: 'Unsupported store action.' },
          { status: 400 }
        );
      }
    }

    if (errorMessage) {
      metric('cctvnow.store.action', 1, { action: actionName, outcome: 'rejected' });
      return NextResponse.json(
        { ok: false, error: errorMessage, snapshot: current },
        { status: 409 }
      );
    }

    await writeServerStore(resultSnapshot);
    metric('cctvnow.store.action', 1, { action: actionName, outcome: 'success' });

    return NextResponse.json({
      ok: true,
      snapshot: resultSnapshot,
      ...extra,
    });
  } catch (error) {
    metric('cctvnow.store.action', 1, { action: actionName, outcome: 'error' });
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Unexpected server error.',
      },
      { status: 500 }
    );
  } finally {
    metric('cctvnow.store.duration_ms', performance.now() - startedAt, {
      action: actionName,
    });
  }
}
