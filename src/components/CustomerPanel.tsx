'use client';

import { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  KeyRound,
  MapPin,
  Phone,
  Radio,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { LiveAreaMap } from '@/components/LiveAreaMap';
import { formatCurrency, formatRelativeTime, getServiceLabel, STATUS_META } from '@/lib/format';
import { SERVICE_OPTIONS } from '@/lib/seed';
import { findEligibleTechnicians } from '@/lib/store-engine';
import { CreateBookingInput } from '@/lib/store-engine';
import { RequestStatus, ServiceCategory, StoreSnapshot, VisitRequest } from '@/types/cctv';

interface CustomerPanelProps {
  snapshot: StoreSnapshot;
  onCreateBooking: (
    input: CreateBookingInput
  ) => Promise<{ ok: boolean; error?: string; requestId?: string }>;
  onCancelBooking: (requestId: string) => Promise<{ ok: boolean; error?: string }>;
  compact?: boolean;
}

const TIMELINE_STEPS: { key: RequestStatus; label: string }[] = [
  { key: 'searching', label: 'Broadcast' },
  { key: 'accepted', label: 'Picked Up' },
  { key: 'on_the_way', label: 'On the Way' },
  { key: 'arrived', label: 'Arrived' },
  { key: 'completed', label: 'Completed' },
];

function getStepIndex(status: RequestStatus): number {
  const idx = TIMELINE_STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

export function CustomerPanel({
  snapshot,
  onCreateBooking,
  onCancelBooking,
  compact = false,
}: CustomerPanelProps) {
  const [selectedService, setSelectedService] =
    useState<ServiceCategory>('new_installation');
  const [area, setArea] = useState<string>(snapshot.config.areas[0] ?? 'Kothrud');
  const [customerName, setCustomerName] = useState('Rohan Deshpande');
  const [customerPhone, setCustomerPhone] = useState('+91 98230 11223');
  const [address, setAddress] = useState('Flat 302, Shanti Niketan Society, Paud Road');
  const [landmark, setLandmark] = useState('Near Karve Statue');
  const [cameraCount, setCameraCount] = useState(4);
  const [issueDescription, setIssueDescription] = useState(
    'Need 4 CCTV cameras installed at home entrance and parking with mobile view.'
  );
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nearbyTechs = useMemo(
    () => findEligibleTechnicians(snapshot.technicians, area),
    [snapshot.technicians, area]
  );

  const trackedRequest: VisitRequest | null = useMemo(() => {
    if (!activeRequestId) return null;
    return snapshot.requests.find((r) => r.id === activeRequestId) ?? null;
  }, [activeRequestId, snapshot.requests]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await onCreateBooking({
        customerName,
        customerPhone,
        area,
        address,
        landmark,
        serviceCategory: selectedService,
        cameraCount,
        issueDescription,
      });
      if (!res.ok) {
        setError(res.error ?? 'Could not place visit request.');
        return;
      }
      if (res.requestId) {
        setActiveRequestId(res.requestId);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const recentRequests = snapshot.requests.slice(0, 4);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            <Camera className="h-3 w-3" />
            CUSTOMER PORTAL
          </span>
          <h2 className="mt-1 text-lg font-bold text-white">
            Book a CCTV Technician
          </h2>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-right">
          <div className="text-[10px] font-medium uppercase tracking-wider text-emerald-300">
            Standard Visit Fee
          </div>
          <div className="text-base font-extrabold text-white">
            {formatCurrency(snapshot.config.visitFee)}
          </div>
        </div>
      </div>

      {/* Live Map */}
      <LiveAreaMap
        area={trackedRequest?.area ?? area}
        status={trackedRequest ? trackedRequest.status : 'idle'}
        nearbyTechnicians={
          trackedRequest
            ? findEligibleTechnicians(
                snapshot.technicians,
                trackedRequest.area,
                trackedRequest.declinedByTechnicianIds
              )
            : nearbyTechs
        }
        assignedTechnicianName={trackedRequest?.assignedTechnicianName}
        etaMinutes={trackedRequest?.etaMinutes}
      />

      {trackedRequest && trackedRequest.status !== 'cancelled' ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-slate-400">
                  {trackedRequest.id}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    STATUS_META[trackedRequest.status].badgeClass
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      STATUS_META[trackedRequest.status].dotClass
                    }`}
                  />
                  {STATUS_META[trackedRequest.status].label}
                </span>
              </div>
              <h3 className="mt-1 text-base font-bold text-white">
                {getServiceLabel(trackedRequest.serviceCategory)} •{' '}
                {trackedRequest.area}
              </h3>
              <p className="text-xs text-slate-400">{trackedRequest.address}</p>
            </div>

            <div className="text-right">
              <div className="text-[11px] text-slate-400">Visit Fee</div>
              <div className="text-base font-bold text-emerald-400">
                {formatCurrency(trackedRequest.visitFee)}
              </div>
            </div>
          </div>

          {/* 5-step timeline */}
          <div className="grid grid-cols-5 gap-1.5">
            {TIMELINE_STEPS.map((step, idx) => {
              const activeIdx = getStepIndex(trackedRequest.status);
              const reached = idx <= activeIdx;
              return (
                <div key={step.key} className="space-y-1">
                  <div
                    className={`h-1.5 rounded-full transition-colors ${
                      reached ? 'bg-emerald-400' : 'bg-slate-800'
                    }`}
                  />
                  <div
                    className={`text-center text-[10px] font-medium ${
                      reached ? 'text-emerald-300' : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </div>
                </div>
              );
            })}
          </div>

          {trackedRequest.status === 'searching' ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
              <div className="flex items-start gap-3">
                <Radio className="mt-0.5 h-5 w-5 shrink-0 text-amber-400 animate-pulse" />
                <div className="flex-1">
                  <div className="text-sm font-semibold text-amber-200">
                    Alert sent to {trackedRequest.notifiedTechnicianIds.length}{' '}
                    verified technician
                    {trackedRequest.notifiedTechnicianIds.length === 1 ? '' : 's'} in{' '}
                    {trackedRequest.area}
                  </div>
                  <p className="mt-0.5 text-xs text-amber-200/80">
                    First technician to accept picks up your visit. Switch to the
                    Technician panel to accept this order live!
                  </p>
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => void onCancelBooking(trackedRequest.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Cancel Request
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 text-sm font-bold text-slate-950">
                    {trackedRequest.assignedTechnicianName
                      ?.split(' ')
                      .map((n) => n[0])
                      .join('') ?? 'CT'}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-white">
                        {trackedRequest.assignedTechnicianName}
                      </span>
                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                        <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                        {trackedRequest.assignedTechnicianRating ?? 4.9}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {trackedRequest.assignedTechnicianPhone}
                      </span>
                      {trackedRequest.etaMinutes !== null &&
                        trackedRequest.status !== 'completed' && (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <Clock className="h-3 w-3" />
                            {trackedRequest.etaMinutes === 0
                              ? 'At your door'
                              : `${trackedRequest.etaMinutes} mins away`}
                          </span>
                        )}
                    </div>
                  </div>
                </div>

                {trackedRequest.status !== 'completed' ? (
                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                      <KeyRound className="h-3 w-3" />
                      Visit OTP
                    </div>
                    <div className="font-mono text-lg font-extrabold tracking-widest text-white">
                      {trackedRequest.otp}
                    </div>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    Paid {formatCurrency(trackedRequest.visitFee)}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-800 pt-3">
            <span className="text-[11px] text-slate-400">
              Booked {formatRelativeTime(trackedRequest.createdAt)}
            </span>
            <button
              type="button"
              onClick={() => setActiveRequestId(null)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              Book Another Visit
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-4"
        >
          {/* Service selection */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              1. Select CCTV Service
            </label>
            <div className={`grid gap-2 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
              {SERVICE_OPTIONS.map((svc) => {
                const selected = selectedService === svc.id;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setSelectedService(svc.id)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      selected
                        ? 'border-emerald-400 bg-emerald-500/10 shadow-sm shadow-emerald-500/10'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">
                        {svc.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          selected
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {svc.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">
                      {svc.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Area & cameras */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                2. Your Area / Zone
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-emerald-400" />
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-emerald-400"
                >
                  {snapshot.config.areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1 text-[11px] text-emerald-300">
                {nearbyTechs.length} online technician
                {nearbyTechs.length === 1 ? '' : 's'} active in {area}
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Number of Cameras
              </label>
              <input
                type="number"
                min={1}
                max={32}
                value={cameraCount}
                onChange={(e) => setCameraCount(Number(e.target.value) || 1)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          {/* Customer details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Your Name
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full name"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98xxx xxxxx"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Complete Visit Address
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Flat / House / Shop No, Building, Street"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Requirement / Issue Note
            </label>
            <textarea
              rows={2}
              value={issueDescription}
              onChange={(e) => setIssueDescription(e.target.value)}
              placeholder="Describe camera issue or installation need..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          {/* Fare summary & CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <div>
                <div className="text-xs font-semibold text-white">
                  Technician Visit & Inspection: {formatCurrency(snapshot.config.visitFee)}
                </div>
                <div className="text-[11px] text-slate-400">
                  Instant alert to {area} technicians • Verified OTP visit
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-105 disabled:opacity-60 sm:w-auto"
            >
              <Wrench className="h-4 w-4" />
              {submitting ? 'Dispatching...' : 'Request Technician Now'}
            </button>
          </div>
        </form>
      )}

      {/* Recent Bookings quick switcher */}
      {recentRequests.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Recent Customer Requests (Click to Track)
            </span>
            <UserCheck className="h-3.5 w-3.5 text-slate-500" />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {recentRequests.map((req) => (
              <button
                key={req.id}
                type="button"
                onClick={() => setActiveRequestId(req.id)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                  trackedRequest?.id === req.id
                    ? 'border-emerald-500/60 bg-emerald-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white">
                    {req.customerName} • {req.area}
                  </div>
                  <div className="truncate text-[11px] text-slate-400">
                    {req.id} • {getServiceLabel(req.serviceCategory)}
                  </div>
                </div>
                <span
                  className={`ml-2 shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    STATUS_META[req.status].badgeClass
                  }`}
                >
                  {STATUS_META[req.status].label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
