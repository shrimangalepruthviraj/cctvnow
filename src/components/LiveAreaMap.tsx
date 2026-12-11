'use client';

import { MapPin, Navigation, Radio, Wrench } from 'lucide-react';
import { RequestStatus, Technician } from '@/types/cctv';

interface LiveAreaMapProps {
  area: string;
  status: RequestStatus | 'idle';
  nearbyTechnicians: Technician[];
  assignedTechnicianName?: string | null;
  etaMinutes?: number | null;
}

const TECH_NODE_POSITIONS = [
  { top: '20%', left: '22%' },
  { top: '26%', left: '76%' },
  { top: '72%', left: '24%' },
  { top: '76%', left: '72%' },
];

export function LiveAreaMap({
  area,
  status,
  nearbyTechnicians,
  assignedTechnicianName,
  etaMinutes,
}: LiveAreaMapProps) {
  const isSearching = status === 'searching';
  const isEnRoute = status === 'accepted' || status === 'on_the_way';
  const isArrived = status === 'arrived' || status === 'completed';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1220] p-4">
      {/* Grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Decorative roads */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
        viewBox="0 0 400 220"
        preserveAspectRatio="none"
      >
        <path
          d="M 0 110 Q 140 80 200 110 T 400 105"
          stroke="#334155"
          strokeWidth="6"
          fill="none"
        />
        <path
          d="M 195 0 Q 210 110 190 220"
          stroke="#334155"
          strokeWidth="5"
          fill="none"
        />
        {isEnRoute && (
          <path
            d="M 92 54 Q 150 75 200 110"
            stroke="#10b981"
            strokeWidth="3"
            strokeDasharray="6 6"
            fill="none"
          />
        )}
      </svg>

      {/* Top overlay pill */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-slate-200">
          <MapPin className="h-3.5 w-3.5 text-emerald-400" />
          <span>{area || 'Select Area'} Zone</span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 text-[11px] text-slate-300">
          {isSearching ? (
            <>
              <Radio className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
              <span className="text-amber-300">
                Pinging {nearbyTechnicians.length} nearby tech
                {nearbyTechnicians.length === 1 ? '' : 's'}
              </span>
            </>
          ) : isEnRoute ? (
            <>
              <Navigation className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-300">
                ETA {etaMinutes ?? 10} mins
              </span>
            </>
          ) : isArrived ? (
            <span className="text-emerald-300 font-medium">
              Technician at Location
            </span>
          ) : (
            <span>{nearbyTechnicians.length} Techs Available</span>
          )}
        </div>
      </div>

      {/* Radar canvas */}
      <div className="relative z-10 my-3 h-40 w-full">
        {/* Center Customer Pin */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          {isSearching && (
            <>
              <span className="radar-ring absolute -inset-6 rounded-full border border-amber-400/60 bg-amber-400/10" />
              <span className="radar-ring-delay absolute -inset-6 rounded-full border border-emerald-400/50 bg-emerald-400/10" />
            </>
          )}
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30">
            <MapPin className="h-5 w-5" />
          </div>
          <span className="mt-1 block text-center text-[10px] font-semibold text-white drop-shadow">
            You
          </span>
        </div>

        {/* Nearby or Assigned Technicians */}
        {(status === 'idle' || isSearching) &&
          nearbyTechnicians.slice(0, 4).map((tech, idx) => {
            const pos = TECH_NODE_POSITIONS[idx % TECH_NODE_POSITIONS.length];
            return (
              <div
                key={tech.id}
                style={{ top: pos.top, left: pos.left }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border text-[10px] font-bold shadow-md ${
                    isSearching
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200 animate-bounce'
                      : 'border-cyan-400/60 bg-slate-900 text-cyan-300'
                  }`}
                >
                  <Wrench className="h-3.5 w-3.5" />
                </div>
                <span className="mt-0.5 block whitespace-nowrap rounded bg-slate-950/80 px-1.5 py-0.5 text-center text-[9px] text-slate-300">
                  {tech.name.split(' ')[0]}
                </span>
              </div>
            );
          })}

        {(isEnRoute || isArrived) && assignedTechnicianName && (
          <div
            style={{
              top: isArrived ? '52%' : '26%',
              left: isArrived ? '58%' : '24%',
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-700"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-emerald-300 bg-slate-900 text-emerald-300 shadow-lg shadow-emerald-500/30">
              <Wrench className="h-4 w-4" />
            </div>
            <span className="mt-0.5 block whitespace-nowrap rounded bg-emerald-950/90 px-1.5 py-0.5 text-center text-[10px] font-semibold text-emerald-300">
              {assignedTechnicianName.split(' ')[0]}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
