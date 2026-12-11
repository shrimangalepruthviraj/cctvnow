import { SERVICE_OPTIONS } from '@/lib/seed';
import { RequestStatus, ServiceCategory } from '@/types/cctv';

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function getServiceLabel(category: ServiceCategory): string {
  return SERVICE_OPTIONS.find((s) => s.id === category)?.title ?? 'CCTV Service';
}

export const STATUS_META: Record<
  RequestStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  searching: {
    label: 'Finding Technician',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dotClass: 'bg-amber-400',
  },
  accepted: {
    label: 'Technician Assigned',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    dotClass: 'bg-sky-400',
  },
  on_the_way: {
    label: 'On the Way',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    dotClass: 'bg-indigo-400',
  },
  arrived: {
    label: 'Arrived at Site',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    dotClass: 'bg-violet-400',
  },
  completed: {
    label: 'Visit Completed',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dotClass: 'bg-emerald-400',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    dotClass: 'bg-rose-400',
  },
};
