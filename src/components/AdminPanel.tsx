'use client';

import { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  IndianRupee,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  Users,
  Wrench,
} from 'lucide-react';
import { formatCurrency, formatRelativeTime, getServiceLabel, STATUS_META } from '@/lib/format';
import { AddTechnicianInput, CreateBookingInput } from '@/lib/store-engine';
import { PlatformConfig, StoreSnapshot } from '@/types/cctv';

interface AdminPanelProps {
  snapshot: StoreSnapshot;
  onToggleTechnician: (
    technicianId: string,
    isOnline?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  onAddTechnician: (
    input: AddTechnicianInput
  ) => Promise<{ ok: boolean; error?: string }>;
  onUpdateConfig: (
    partial: Partial<PlatformConfig>
  ) => Promise<{ ok: boolean; error?: string }>;
  onCancelBooking: (requestId: string) => Promise<{ ok: boolean; error?: string }>;
  onSimulateBooking: (
    input: CreateBookingInput
  ) => Promise<{ ok: boolean; error?: string; requestId?: string }>;
  onResetDemo: () => Promise<{ ok: boolean; error?: string }>;
  compact?: boolean;
}

export function AdminPanel({
  snapshot,
  onToggleTechnician,
  onAddTechnician,
  onUpdateConfig,
  onCancelBooking,
  onSimulateBooking,
  onResetDemo,
  compact = false,
}: AdminPanelProps) {
  const [filter, setFilter] = useState<'all' | 'searching' | 'active' | 'completed'>('all');
  const [showAddTech, setShowAddTech] = useState(false);
  const [techName, setTechName] = useState('');
  const [techPhone, setTechPhone] = useState('+91 98');
  const [techArea, setTechArea] = useState(snapshot.config.areas[0] ?? 'Kothrud');
  const [techSpecialty, setTechSpecialty] = useState('IP & HD CCTV Specialist');
  const [feeInput, setFeeInput] = useState(String(snapshot.config.visitFee));
  const [notice, setNotice] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = snapshot.requests.length;
    const searching = snapshot.requests.filter((r) => r.status === 'searching').length;
    const active = snapshot.requests.filter(
      (r) =>
        r.status === 'accepted' ||
        r.status === 'on_the_way' ||
        r.status === 'arrived'
    ).length;
    const completedList = snapshot.requests.filter((r) => r.status === 'completed');
    const visitRevenue = completedList.reduce((acc, r) => acc + r.visitFee, 0);
    const onlineTechs = snapshot.technicians.filter((t) => t.isOnline).length;
    return {
      total,
      searching,
      active,
      completed: completedList.length,
      visitRevenue,
      onlineTechs,
    };
  }, [snapshot]);

  const filteredRequests = useMemo(() => {
    switch (filter) {
      case 'searching':
        return snapshot.requests.filter((r) => r.status === 'searching');
      case 'active':
        return snapshot.requests.filter(
          (r) =>
            r.status === 'accepted' ||
            r.status === 'on_the_way' ||
            r.status === 'arrived'
        );
      case 'completed':
        return snapshot.requests.filter((r) => r.status === 'completed');
      default:
        return snapshot.requests;
    }
  }, [filter, snapshot.requests]);

  const handleAddTech = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await onAddTechnician({
      name: techName,
      phone: techPhone,
      areas: [techArea],
      experienceYears: 4,
      specialty: techSpecialty,
    });
    if (res.ok) {
      setTechName('');
      setTechPhone('+91 98');
      setShowAddTech(false);
      setNotice('New CCTV technician onboarded and set Online.');
    } else if (res.error) {
      setNotice(res.error);
    }
  };

  const handleSimulateOrder = async () => {
    const sampleAreas = snapshot.config.areas;
    const randomArea = sampleAreas[Math.floor(Math.random() * sampleAreas.length)] ?? 'Kothrud';
    const res = await onSimulateBooking({
      customerName: 'Aarav Joshi',
      customerPhone: '+91 98900 45120',
      area: randomArea,
      address: `Bungalow 7, Green Park, ${randomArea}`,
      serviceCategory: 'repair_maintenance',
      cameraCount: 3,
      issueDescription: 'DVR beeping continuously and 1 outdoor camera offline.',
    });
    if (res.ok) {
      setNotice(`Simulated live customer visit ${res.requestId} in ${randomArea}.`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-violet-300">
            <LayoutDashboard className="h-3 w-3" />
            ADMIN CONTROL PANEL
          </span>
          <h2 className="mt-1 text-lg font-bold text-white">
            Live Operations, Dispatch & Payouts
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleSimulateOrder()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
          >
            <Activity className="h-3.5 w-3.5" />
            Simulate Customer Ping
          </button>
          <button
            type="button"
            onClick={() => void onResetDemo()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Demo
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-200">
          {notice}
        </div>
      )}

      {/* KPI Grid */}
      <div className={`grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Requests</span>
            <Activity className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-white">
            {stats.total}
          </div>
          <div className="text-[11px] text-amber-300">
            {stats.searching} waiting pickup • {stats.active} active
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Online Technicians</span>
            <Users className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-white">
            {stats.onlineTechs}{' '}
            <span className="text-sm font-medium text-slate-400">
              / {snapshot.technicians.length}
            </span>
          </div>
          <div className="text-[11px] text-slate-400">
            Across {snapshot.config.areas.length} service areas
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completed Visits</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-white">
            {stats.completed}
          </div>
          <div className="text-[11px] text-slate-400">OTP verified site visits</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Visit Payouts Settled</span>
            <IndianRupee className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-emerald-400">
            {formatCurrency(stats.visitRevenue)}
          </div>
          <div className="text-[11px] text-slate-400">
            @{formatCurrency(snapshot.config.visitFee)} per visit
          </div>
        </div>
      </div>

      {/* Live Order Dispatch Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">Live Order Dispatch Feed</h3>
          <div className="flex flex-wrap gap-1">
            {(['all', 'searching', 'active', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize ${
                  filter === tab
                    ? 'bg-violet-500 text-white'
                    : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
          {filteredRequests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
              No requests in this filter.
            </div>
          ) : (
            filteredRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-300">
                      {req.id}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        STATUS_META[req.status].badgeClass
                      }`}
                    >
                      {STATUS_META[req.status].label}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {formatRelativeTime(req.createdAt)}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-white">
                    {req.customerName} • {req.area} •{' '}
                    <span className="text-slate-300 font-normal">
                      {getServiceLabel(req.serviceCategory)}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {req.assignedTechnicianName
                      ? `Assigned: ${req.assignedTechnicianName} • OTP: ${req.otp}`
                      : `Broadcasted to ${req.notifiedTechnicianIds.length} online tech(s) in ${req.area}`}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-400">
                    {formatCurrency(req.visitFee)}
                  </span>
                  {req.status === 'searching' && (
                    <button
                      type="button"
                      onClick={() => void onCancelBooking(req.id)}
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[10px] font-semibold text-rose-300 hover:bg-rose-500/20"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Technician Fleet + Settings */}
      {!compact && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <Wrench className="h-4 w-4 text-cyan-400" />
                Technician Fleet & Area Coverage
              </h3>
              <button
                type="button"
                onClick={() => setShowAddTech((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Technician
              </button>
            </div>

            {showAddTech && (
              <form
                onSubmit={handleAddTech}
                className="grid grid-cols-1 gap-2 rounded-xl border border-cyan-500/30 bg-slate-950 p-3 sm:grid-cols-2"
              >
                <input
                  type="text"
                  required
                  value={techName}
                  onChange={(e) => setTechName(e.target.value)}
                  placeholder="Technician Full Name"
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="tel"
                  required
                  value={techPhone}
                  onChange={(e) => setTechPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
                />
                <select
                  value={techArea}
                  onChange={(e) => setTechArea(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
                >
                  {snapshot.config.areas.map((a) => (
                    <option key={a} value={a}>
                      Primary Area: {a}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={techSpecialty}
                  onChange={(e) => setTechSpecialty(e.target.value)}
                  placeholder="Specialty (e.g. Hikvision IP)"
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
                />
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddTech(false)}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950"
                  >
                    Save & Activate
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {snapshot.technicians.map((tech) => (
                <div
                  key={tech.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">
                        {tech.name}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {tech.phone}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {tech.areas.map((a) => (
                        <span
                          key={a}
                          className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs font-bold text-emerald-400">
                        {formatCurrency(tech.walletBalance)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {tech.completedVisits} visits
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void onToggleTechnician(tech.id)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        tech.isOnline
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {tech.isOnline ? 'Online' : 'Offline'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Visit Fee Configuration */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <Settings className="h-4 w-4 text-violet-400" />
              Visit Pricing Controls
            </h3>
            <p className="text-xs text-slate-400">
              Set the flat technician visit payout credited upon OTP-verified site
              completion.
            </p>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                Standard Visit Fee (₹)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={50}
                  max={5000}
                  value={feeInput}
                  onChange={(e) => setFeeInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-bold text-white outline-none focus:border-violet-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    const num = Number(feeInput);
                    if (num > 0) {
                      void onUpdateConfig({ visitFee: num });
                      setNotice(`Visit fee updated to ${formatCurrency(num)}.`);
                    }
                  }}
                  className="rounded-xl bg-violet-500 px-4 py-2 text-xs font-bold text-white hover:bg-violet-400"
                >
                  Update
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                Dispatch Rule Active
              </div>
              <p>
                Requests broadcast simultaneously to all Online technicians
                mapped to the customer&apos;s area. First-accept locks the order.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
