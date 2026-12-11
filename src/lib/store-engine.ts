import { createInitialSnapshot } from '@/lib/seed';
import {
  PlatformConfig,
  RequestStatus,
  ServiceCategory,
  StoreSnapshot,
  Technician,
  VisitRequest,
} from '@/types/cctv';

export interface CreateBookingInput {
  customerName: string;
  customerPhone: string;
  area: string;
  address: string;
  landmark?: string;
  serviceCategory: ServiceCategory;
  cameraCount: number;
  issueDescription: string;
}

export interface AddTechnicianInput {
  name: string;
  phone: string;
  areas: string[];
  experienceYears: number;
  specialty: string;
}

export interface ActionResult {
  snapshot: StoreSnapshot;
  request?: VisitRequest;
  technician?: Technician;
  error?: string;
}

function generateOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function generateRequestId(existing: VisitRequest[]): string {
  const base = 1044 + existing.length;
  const suffix = Math.floor(10 + Math.random() * 89);
  return `REQ-${base}${suffix}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function findEligibleTechnicians(
  technicians: Technician[],
  area: string,
  declinedIds: string[] = []
): Technician[] {
  const normalizedArea = area.trim().toLowerCase();
  return technicians.filter(
    (tech) =>
      tech.isOnline &&
      tech.verified &&
      !declinedIds.includes(tech.id) &&
      tech.areas.some((a) => a.trim().toLowerCase() === normalizedArea)
  );
}

export function createBooking(
  snapshot: StoreSnapshot,
  input: CreateBookingInput
): ActionResult {
  const customerName = input.customerName.trim();
  const customerPhone = input.customerPhone.trim();
  const area = input.area.trim();
  const address = input.address.trim();

  if (!customerName || !customerPhone || !area || !address) {
    return {
      snapshot,
      error: 'Please fill in customer name, phone, area, and full address.',
    };
  }

  const notified = findEligibleTechnicians(snapshot.technicians, area).map((t) => t.id);

  const newRequest: VisitRequest = {
    id: generateRequestId(snapshot.requests),
    customerName,
    customerPhone,
    area,
    address,
    landmark: input.landmark?.trim() || '',
    serviceCategory: input.serviceCategory,
    cameraCount: Math.max(1, Number(input.cameraCount) || 1),
    issueDescription:
      input.issueDescription.trim() || 'CCTV site visit & technical inspection required.',
    visitFee: snapshot.config.visitFee,
    status: 'searching',
    otp: generateOtp(),
    assignedTechnicianId: null,
    assignedTechnicianName: null,
    assignedTechnicianPhone: null,
    assignedTechnicianRating: null,
    etaMinutes: null,
    declinedByTechnicianIds: [],
    notifiedTechnicianIds: notified,
    createdAt: new Date().toISOString(),
    acceptedAt: null,
    completedAt: null,
    payoutCredited: false,
  };

  return {
    request: newRequest,
    snapshot: {
      ...snapshot,
      requests: [newRequest, ...snapshot.requests],
      updatedAt: new Date().toISOString(),
    },
  };
}

export function acceptBooking(
  snapshot: StoreSnapshot,
  requestId: string,
  technicianId: string
): ActionResult {
  const req = snapshot.requests.find((r) => r.id === requestId);
  if (!req) {
    return { snapshot, error: 'Visit request not found.' };
  }
  if (req.status !== 'searching') {
    return {
      snapshot,
      error:
        req.assignedTechnicianName
          ? `Already picked up by ${req.assignedTechnicianName}.`
          : 'This request is no longer available for pickup.',
    };
  }

  const tech = snapshot.technicians.find((t) => t.id === technicianId);
  if (!tech) {
    return { snapshot, error: 'Technician profile not found.' };
  }
  if (!tech.isOnline) {
    return { snapshot, error: 'Go Online first to pick up customer visits.' };
  }

  const eta = Math.floor(8 + Math.random() * 11);
  const updatedReq: VisitRequest = {
    ...req,
    status: 'accepted',
    assignedTechnicianId: tech.id,
    assignedTechnicianName: tech.name,
    assignedTechnicianPhone: tech.phone,
    assignedTechnicianRating: tech.rating,
    etaMinutes: eta,
    acceptedAt: new Date().toISOString(),
  };

  return {
    request: updatedReq,
    technician: tech,
    snapshot: {
      ...snapshot,
      requests: snapshot.requests.map((r) => (r.id === requestId ? updatedReq : r)),
      updatedAt: new Date().toISOString(),
    },
  };
}

export function declineBooking(
  snapshot: StoreSnapshot,
  requestId: string,
  technicianId: string
): ActionResult {
  const req = snapshot.requests.find((r) => r.id === requestId);
  if (!req || req.status !== 'searching') {
    return { snapshot };
  }

  if (req.declinedByTechnicianIds.includes(technicianId)) {
    return { snapshot, request: req };
  }

  const updatedReq: VisitRequest = {
    ...req,
    declinedByTechnicianIds: [...req.declinedByTechnicianIds, technicianId],
  };

  return {
    request: updatedReq,
    snapshot: {
      ...snapshot,
      requests: snapshot.requests.map((r) => (r.id === requestId ? updatedReq : r)),
      updatedAt: new Date().toISOString(),
    },
  };
}

export function updateBookingStatus(
  snapshot: StoreSnapshot,
  requestId: string,
  nextStatus: RequestStatus,
  otpInput?: string
): ActionResult {
  const req = snapshot.requests.find((r) => r.id === requestId);
  if (!req) {
    return { snapshot, error: 'Visit request not found.' };
  }

  if (nextStatus === 'completed') {
    if (otpInput !== undefined && otpInput.trim() !== req.otp) {
      return {
        snapshot,
        error: `Invalid Customer OTP. Ask customer for 4-digit code (${req.otp} in demo).`,
      };
    }
  }

  const isCompleting = nextStatus === 'completed' && !req.payoutCredited;

  const updatedReq: VisitRequest = {
    ...req,
    status: nextStatus,
    etaMinutes:
      nextStatus === 'arrived' || nextStatus === 'completed' ? 0 : req.etaMinutes,
    completedAt: nextStatus === 'completed' ? new Date().toISOString() : req.completedAt,
    payoutCredited: isCompleting ? true : req.payoutCredited,
  };

  let technicians = snapshot.technicians;
  if (isCompleting && req.assignedTechnicianId) {
    technicians = snapshot.technicians.map((tech) =>
      tech.id === req.assignedTechnicianId
        ? {
            ...tech,
            completedVisits: tech.completedVisits + 1,
            walletBalance: tech.walletBalance + req.visitFee,
          }
        : tech
    );
  }

  return {
    request: updatedReq,
    snapshot: {
      ...snapshot,
      technicians,
      requests: snapshot.requests.map((r) => (r.id === requestId ? updatedReq : r)),
      updatedAt: new Date().toISOString(),
    },
  };
}

export function toggleTechnicianOnline(
  snapshot: StoreSnapshot,
  technicianId: string,
  isOnline?: boolean
): ActionResult {
  const tech = snapshot.technicians.find((t) => t.id === technicianId);
  if (!tech) {
    return { snapshot, error: 'Technician not found.' };
  }

  const nextOnline = typeof isOnline === 'boolean' ? isOnline : !tech.isOnline;
  const updatedTech: Technician = { ...tech, isOnline: nextOnline };

  return {
    technician: updatedTech,
    snapshot: {
      ...snapshot,
      technicians: snapshot.technicians.map((t) =>
        t.id === technicianId ? updatedTech : t
      ),
      updatedAt: new Date().toISOString(),
    },
  };
}

export function addTechnician(
  snapshot: StoreSnapshot,
  input: AddTechnicianInput
): ActionResult {
  const name = input.name.trim();
  const phone = input.phone.trim();
  const areas = input.areas.map((a) => a.trim()).filter(Boolean);

  if (!name || !phone || areas.length === 0) {
    return {
      snapshot,
      error: 'Technician name, phone, and at least one service area are required.',
    };
  }

  const newTech: Technician = {
    id: `tech-${Date.now().toString(36)}`,
    name,
    phone,
    areas,
    rating: 4.8,
    completedVisits: 0,
    walletBalance: 0,
    isOnline: true,
    verified: true,
    experienceYears: Math.max(1, Number(input.experienceYears) || 2),
    specialty: input.specialty.trim() || 'CCTV Installation & Maintenance',
    avatarInitials: getInitials(name),
    currentArea: areas[0],
  };

  return {
    technician: newTech,
    snapshot: {
      ...snapshot,
      technicians: [newTech, ...snapshot.technicians],
      updatedAt: new Date().toISOString(),
    },
  };
}

export function updatePlatformConfig(
  snapshot: StoreSnapshot,
  partial: Partial<PlatformConfig>
): ActionResult {
  const nextFee =
    typeof partial.visitFee === 'number' && partial.visitFee > 0
      ? Math.round(partial.visitFee)
      : snapshot.config.visitFee;

  const nextAreas =
    Array.isArray(partial.areas) && partial.areas.length > 0
      ? partial.areas.map((a) => a.trim()).filter(Boolean)
      : snapshot.config.areas;

  return {
    snapshot: {
      ...snapshot,
      config: {
        ...snapshot.config,
        ...partial,
        visitFee: nextFee,
        areas: nextAreas,
      },
      updatedAt: new Date().toISOString(),
    },
  };
}

export function resetDemoSnapshot(): StoreSnapshot {
  return createInitialSnapshot();
}
