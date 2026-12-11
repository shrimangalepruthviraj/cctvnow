'use client';

import { useMemo, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  IndianRupee,
  KeyRound,
  MapPin,
  Navigation,
  Phone,
  Power,
  ShieldCheck,
  Star,
  Wallet,
  Wrench,
} from 'lucide-react';
import { formatCurrency, formatRelativeTime, getServiceLabel, STATUS_META } from '@/lib/format';
import { RequestStatus, StoreSnapshot } from '@/types/cctv';

interface TechnicianPanelProps {
  snapshot: StoreSnapshot;
  onAcceptBooking: (
    requestId: string,
    technicianId: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeclineBooking: (
    requestId: string,
    technicianId: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onUpdateStatus: (
    requestId: string,
    status: RequestStatus,
    otp?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onToggleOnline: (
    technicianId: string,
    isOnline?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
}

export function TechnicianPanel({
  snapshot,
  onAcceptBooking,
  onDeclineBooking,
  onUpdateStatus,
  onToggleOnline,
}: TechnicianPanelProps) {
  const [selectedTechId, setSelectedTechId] = useState<string>(
    snapshot.technicians[0]?.id ?? 'tech-1'
  );
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const activeTech = useMemo(
    () =>
      snapshot.technicians.find((t) => t.id === selectedTechId) ??
      snapshot.technicians[0],
    [snapshot.technicians, selectedTechId]
  );

  const incomingAlerts = useMemo(() => {
    if (!activeTech || !activeTech.isOnline) return [];
    const techAreas = activeTech.areas.map((a) => a.toLowerCase());
    return snapshot.requests.filter(
      (req) =>
        req.status === 'searching' &&
        techAreas.includes(req.area.toLowerCase()) &&
        !req.declinedByTechnicianIds.includes(activeTech.id)
    );
  }, [activeTech, snapshot.requests]);

  const activeJobs = useMemo(() => {
    if (!activeTech) return [];
    return snapshot.requests.filter(
      (req) =>
        req.assignedTechnicianId === activeTech.id &&
        req.status !== 'completed' &&
        req.status !== 'cancelled'
    );
  }, [activeTech, snapshot.requests]);

  const completedJobs = useMemo(() => {
    if (!activeTech) return [];
    return snapshot.requests.filter(
      (req) =>
        req.assignedTechnicianId === activeTech.id && req.status === 'completed'
    );
  }, [activeTech, snapshot.requests]);

  if (!activeTech) return null;

  const handleAccept = async (requestId: string) => {
    setFeedback(null);
    const res = await onAcceptBooking(requestId, activeTech.id);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Could not pick up order.' });
    } else {
      setFeedback({
        type: 'ok',
        text: `Order ${requestId} picked up! Head to customer location.`,
      });
    }
  };

  const handleCompleteWithOtp = async (requestId: string) => {
    setFeedback(null);
    const otp = otpInputs[requestId] ?? '';
    const res = await onUpdateStatus(requestId, 'completed', otp);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Invalid OTP.' });
    } else {
      setFeedback({
        type: 'ok',
        text: `Visit completed! ${formatCurrency(snapshot.config.visitFee)} credited to ${activeTech.name}'s wallet.`,
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Technician Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
            <Wrench className="h-3 w-3" />
            TECHNICIAN PARTNER APP
          </span>
          <h2 className="mt-1 text-lg font-bold text-white">
            Area Dispatch & Visit Earnings
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={activeTech.id}
            onChange={(e) => {
              setSelectedTechId(e.target.value);
              setFeedback(null);
            }}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-cyan-400"
          >
            {snapshot.technicians.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.areas.join(', ')})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void onToggleOnline(activeTech.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              activeTech.isOnline
                ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/25'
                : 'border border-slate-700 bg-slate-800 text-slate-300'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            {activeTech.isOnline ? 'ONLINE' : 'OFFLINE'}
          </button>
        </div>
      </div>

      {/* Technician Stats Card */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 text-xs font-bold text-slate-950">
                {activeTech.avatarInitials}
              </div>
              <div>
                <div className="flex items-center gap-1 text-sm font-bold text-white">
                  {activeTech.name}
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                </div>
                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  <span>{activeTech.rating}</span>
                  <span>• {activeTech.experienceYears} yrs exp</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1">
            {activeTech.areas.map((a) => (
              <span
                key={a}
                className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-medium text-slate-300"
              >
                {a}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Wallet Balance</span>
            <Wallet className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-400">
            {formatCurrency(activeTech.walletBalance)}
          </div>
          <div className="text-[11px] text-slate-400">
            {formatCurrency(snapshot.config.visitFee)} earned per completed visit
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completed Visits</span>
            <CheckCircle2 className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {activeTech.completedVisits}
          </div>
          <div className="text-[11px] text-slate-400">
            {activeJobs.length} active • {incomingAlerts.length} incoming alerts
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Incoming Area Job Alerts */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BellRing
              className={`h-4 w-4 ${
                incomingAlerts.length > 0
                  ? 'text-amber-400 animate-bounce'
                  : 'text-slate-500'
              }`}
            />
            <h3 className="text-sm font-bold text-white">
              Incoming Area Visit Requests
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            Areas: {activeTech.areas.join(', ')}
          </span>
        </div>

        {!activeTech.isOnline ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-center text-xs text-slate-400">
            You are currently <span className="font-semibold text-slate-200">OFFLINE</span>.
            Toggle ONLINE above to receive CCTV visit alerts in your area.
          </div>
        ) : incomingAlerts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-4 text-center text-xs text-slate-400">
            Listening for new customer requests in{' '}
            <span className="text-slate-200 font-medium">
              {activeTech.areas.join(', ')}
            </span>
            ... Submit a request from the Customer panel to see the live Ola/Uber pickup alert!
          </div>
        ) : (
          <div className="space-y-3">
            {incomingAlerts.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-amber-400/50 bg-gradient-to-br from-amber-500/15 via-slate-900 to-slate-950 p-4 shadow-lg shadow-amber-500/5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-950">
                        New Visit Ping
                      </span>
                      <span className="font-mono text-xs text-slate-300">
                        {req.id}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(req.createdAt)}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-sm font-bold text-white">
                      {getServiceLabel(req.serviceCategory)} ({req.cameraCount} cameras)
                    </h4>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-amber-400" />
                      {req.area} — {req.address}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      &ldquo;{req.issueDescription}&rdquo;
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-right">
                    <div className="text-[10px] font-semibold uppercase text-emerald-300">
                      Visit Payout
                    </div>
                    <div className="flex items-center justify-end text-lg font-extrabold text-emerald-300">
                      <IndianRupee className="h-4 w-4" />
                      {req.visitFee}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => void onDeclineBooking(req.id, activeTech.id)}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                  >
                    Skip
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleAccept(req.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 hover:bg-emerald-400"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Accept & Pickup Order ({formatCurrency(req.visitFee)})
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Assigned Jobs */}
      {activeJobs.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
          <h3 className="text-sm font-bold text-white">
            Active Assigned Visits ({activeJobs.length})
          </h3>
          {activeJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-3.5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-400">{job.id}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        STATUS_META[job.status].badgeClass
                      }`}
                    >
                      {STATUS_META[job.status].label}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-bold text-white">
                    {job.customerName} • {job.area}
                  </div>
                  <div className="text-xs text-slate-400">{job.address}</div>
                  <div className="mt-1 inline-flex items-center gap-1 text-xs text-cyan-300">
                    <Phone className="h-3 w-3" />
                    {job.customerPhone}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[11px] text-slate-400">On Completion</div>
                  <div className="text-base font-bold text-emerald-400">
                    +{formatCurrency(job.visitFee)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                {job.status === 'accepted' && (
                  <button
                    type="button"
                    onClick={() => void onUpdateStatus(job.id, 'on_the_way')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-400"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Start Trip (On the Way)
                  </button>
                )}

                {job.status === 'on_the_way' && (
                  <button
                    type="button"
                    onClick={() => void onUpdateStatus(job.id, 'arrived')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500 px-4 py-2 text-xs font-bold text-white hover:bg-violet-400"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Mark Arrived at Customer Site
                  </button>
                )}

                {job.status === 'arrived' && (
                  <div className="flex w-full flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[140px]">
                      <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-cyan-400" />
                      <input
                        type="text"
                        maxLength={4}
                        value={otpInputs[job.id] ?? ''}
                        onChange={(e) =>
                          setOtpInputs((prev) => ({
                            ...prev,
                            [job.id]: e.target.value,
                          }))
                        }
                        placeholder={`Customer OTP (Demo: ${job.otp})`}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-8 pr-3 font-mono text-xs text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCompleteWithOtp(job.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verify OTP & Earn {formatCurrency(job.visitFee)}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Completed Visit Ledger */}
      {completedJobs.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Recent Completed Visits Ledger
          </h3>
          <div className="space-y-2">
            {completedJobs.slice(0, 4).map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">
                    {job.customerName} • {job.area}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {job.id} • {getServiceLabel(job.serviceCategory)}
                  </div>
                </div>
                <span className="font-bold text-emerald-400">
                  +{formatCurrency(job.visitFee)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
