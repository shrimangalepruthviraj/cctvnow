'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createInitialSnapshot } from '@/lib/seed';
import {
  acceptBooking,
  AddTechnicianInput,
  addTechnician,
  createBooking,
  CreateBookingInput,
  declineBooking,
  resetDemoSnapshot,
  toggleTechnicianOnline,
  updateBookingStatus,
  updatePlatformConfig,
} from '@/lib/store-engine';
import { PlatformConfig, RequestStatus, StoreSnapshot } from '@/types/cctv';

const STORAGE_KEY = 'cctvnow:snapshot:v1';
const CHANNEL_NAME = 'cctvnow-sync-v1';

interface SyncMessage {
  type: 'SNAPSHOT_UPDATED';
  snapshot: StoreSnapshot;
  originId: string;
}

function readLocalSnapshot(): StoreSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoreSnapshot;
    if (parsed && Array.isArray(parsed.requests) && Array.isArray(parsed.technicians)) {
      return parsed;
    }
  } catch {
    // Ignore invalid storage entries
  }
  return null;
}

function writeLocalSnapshot(snapshot: StoreSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

function isNewerSnapshot(candidate: StoreSnapshot, current: StoreSnapshot): boolean {
  return Date.parse(candidate.updatedAt) > Date.parse(current.updatedAt);
}

export function useCCTVStore() {
  const [snapshot, setSnapshot] = useState<StoreSnapshot>(() => createInitialSnapshot());
  const [hydrated, setHydrated] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const snapshotRef = useRef(snapshot);
  const tabIdRef = useRef<string>('');
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  const broadcastSnapshot = useCallback((next: StoreSnapshot) => {
    snapshotRef.current = next;
    setSnapshot(next);
    writeLocalSnapshot(next);
    if (channelRef.current) {
      const msg: SyncMessage = {
        type: 'SNAPSHOT_UPDATED',
        snapshot: next,
        originId: tabIdRef.current,
      };
      channelRef.current.postMessage(msg);
    }
  }, []);

  const fetchServerSnapshot = useCallback(async () => {
    try {
      const res = await fetch('/api/store', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { ok?: boolean; snapshot?: StoreSnapshot };
      if (!data.ok || !data.snapshot) return;

      const local = snapshotRef.current;
      if (isNewerSnapshot(data.snapshot, local)) {
        snapshotRef.current = data.snapshot;
        setSnapshot(data.snapshot);
        writeLocalSnapshot(data.snapshot);
      } else if (isNewerSnapshot(local, data.snapshot)) {
        // Re-hydrate warm/cold serverless instance with newer client demo state
        await fetch('/api/store', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'sync_snapshot',
            payload: { snapshot: local },
          }),
        });
      }
    } catch {
      // Offline / transient network errors shouldn't break local demo sync
    }
  }, []);

  useEffect(() => {
    tabIdRef.current = `tab-${Math.random().toString(36).slice(2, 9)}`;

    const local = readLocalSnapshot();
    if (local) {
      snapshotRef.current = local;
      setSnapshot(local);
    } else {
      writeLocalSnapshot(snapshotRef.current);
    }
    setHydrated(true);

    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event: MessageEvent<SyncMessage>) => {
        const msg = event.data;
        if (!msg || msg.type !== 'SNAPSHOT_UPDATED') return;
        if (msg.originId === tabIdRef.current) return;
        snapshotRef.current = msg.snapshot;
        setSnapshot(msg.snapshot);
        writeLocalSnapshot(msg.snapshot);
      };
      channelRef.current = channel;
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue) as StoreSnapshot;
        if (parsed && Array.isArray(parsed.requests)) {
          snapshotRef.current = parsed;
          setSnapshot(parsed);
        }
      } catch {
        // Ignore parse error
      }
    };
    window.addEventListener('storage', onStorage);

    void fetchServerSnapshot();
    const interval = window.setInterval(() => {
      void fetchServerSnapshot();
    }, 2500);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.clearInterval(interval);
      channelRef.current?.close();
      channelRef.current = null;
    };
  }, [fetchServerSnapshot]);

  const dispatchAction = useCallback(
    async <T extends Record<string, unknown>>(
      action: string,
      payload: T,
      localRunner: (current: StoreSnapshot) => {
        snapshot: StoreSnapshot;
        error?: string;
        request?: unknown;
        technician?: unknown;
      }
    ): Promise<{ ok: boolean; error?: string; requestId?: string }> => {
      setSyncing(true);
      const previousSnapshot = snapshotRef.current;
      try {
        const localResult = localRunner(previousSnapshot);
        if (localResult.error) {
          return { ok: false, error: localResult.error };
        }

        broadcastSnapshot(localResult.snapshot);

        try {
          const res = await fetch('/api/store', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, payload }),
          });
          const data = (await res.json()) as {
            ok: boolean;
            error?: string;
            snapshot?: StoreSnapshot;
          };
          if (res.status === 401 || res.status === 403) {
            broadcastSnapshot(previousSnapshot);
            return { ok: false, error: data.error || 'Role access denied.' };
          }
          if (!res.ok || !data.ok) {
            if (data.snapshot && res.status === 409) {
              // Sync authoritative server conflict state when newer
              if (isNewerSnapshot(data.snapshot, localResult.snapshot)) {
                broadcastSnapshot(data.snapshot);
              }
            }
            // Keep local demo working seamlessly if server cold-started without the request
            if (res.status === 409 && data.error?.includes('not found')) {
              await fetch('/api/store', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'sync_snapshot',
                  payload: { snapshot: localResult.snapshot },
                }),
              });
              const reqObj = localResult.request as { id?: string } | undefined;
              return { ok: true, requestId: reqObj?.id };
            }
            return { ok: false, error: data.error || 'Action could not be completed.' };
          }
          if (data.snapshot && isNewerSnapshot(data.snapshot, snapshotRef.current)) {
            broadcastSnapshot(data.snapshot);
          }
        } catch {
          // Local BroadcastChannel + localStorage still succeeds immediately
        }

        const reqObj = localResult.request as { id?: string } | undefined;
        return { ok: true, requestId: reqObj?.id };
      } finally {
        setSyncing(false);
      }
    },
    [broadcastSnapshot]
  );

  const actions = {
    createBooking: (input: CreateBookingInput) =>
      dispatchAction('create_booking', input as unknown as Record<string, unknown>, (s) =>
        createBooking(s, input)
      ),
    acceptBooking: (requestId: string, technicianId: string) =>
      dispatchAction('accept_booking', { requestId, technicianId }, (s) =>
        acceptBooking(s, requestId, technicianId)
      ),
    declineBooking: (requestId: string, technicianId: string) =>
      dispatchAction('decline_booking', { requestId, technicianId }, (s) =>
        declineBooking(s, requestId, technicianId)
      ),
    updateStatus: (requestId: string, status: RequestStatus, otp?: string) =>
      dispatchAction('update_status', { requestId, status, otp }, (s) =>
        updateBookingStatus(s, requestId, status, otp)
      ),
    toggleTechnician: (technicianId: string, isOnline?: boolean) =>
      dispatchAction('toggle_technician', { technicianId, isOnline }, (s) =>
        toggleTechnicianOnline(s, technicianId, isOnline)
      ),
    addTechnician: (input: AddTechnicianInput) =>
      dispatchAction('add_technician', input as unknown as Record<string, unknown>, (s) =>
        addTechnician(s, input)
      ),
    updateConfig: (partial: Partial<PlatformConfig>) =>
      dispatchAction('update_config', partial as unknown as Record<string, unknown>, (s) =>
        updatePlatformConfig(s, partial)
      ),
    resetDemo: () =>
      dispatchAction('reset_demo', {}, () => ({
        snapshot: resetDemoSnapshot(),
      })),
  };

  return {
    snapshot,
    hydrated,
    syncing,
    ...actions,
  };
}
