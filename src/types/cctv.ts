export type ServiceCategory =
  | 'new_installation'
  | 'repair_maintenance'
  | 'dvr_nvr_setup'
  | 'wiring_upgrade';

export type RequestStatus =
  | 'searching'
  | 'accepted'
  | 'on_the_way'
  | 'arrived'
  | 'completed'
  | 'cancelled';

export interface ServiceOption {
  id: ServiceCategory;
  title: string;
  subtitle: string;
  estimatedTime: string;
  badge: string;
}

export interface Technician {
  id: string;
  name: string;
  phone: string;
  areas: string[];
  rating: number;
  completedVisits: number;
  walletBalance: number;
  isOnline: boolean;
  verified: boolean;
  experienceYears: number;
  specialty: string;
  avatarInitials: string;
  currentArea: string;
}

export interface VisitRequest {
  id: string;
  customerName: string;
  customerPhone: string;
  area: string;
  address: string;
  landmark?: string;
  serviceCategory: ServiceCategory;
  cameraCount: number;
  issueDescription: string;
  visitFee: number;
  status: RequestStatus;
  otp: string;
  assignedTechnicianId: string | null;
  assignedTechnicianName: string | null;
  assignedTechnicianPhone: string | null;
  assignedTechnicianRating: number | null;
  etaMinutes: number | null;
  declinedByTechnicianIds: string[];
  notifiedTechnicianIds: string[];
  createdAt: string;
  acceptedAt: string | null;
  completedAt: string | null;
  payoutCredited: boolean;
}

export interface PlatformConfig {
  brandName: string;
  visitFee: number;
  areas: string[];
}

export interface StoreSnapshot {
  requests: VisitRequest[];
  technicians: Technician[];
  config: PlatformConfig;
  updatedAt: string;
}
