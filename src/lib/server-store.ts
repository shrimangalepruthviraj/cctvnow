import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createInitialSnapshot } from '@/lib/seed';
import { StoreSnapshot } from '@/types/cctv';

const STORE_FILE_PATH = path.join(os.tmpdir(), 'cctvnow-demo-store.json');

declare global {
  var __cctvnowStore: StoreSnapshot | undefined;
}

export async function readServerStore(): Promise<StoreSnapshot> {
  if (globalThis.__cctvnowStore) {
    return globalThis.__cctvnowStore;
  }

  try {
    const raw = await fs.readFile(STORE_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreSnapshot;
    if (parsed && Array.isArray(parsed.requests) && Array.isArray(parsed.technicians)) {
      globalThis.__cctvnowStore = parsed;
      return parsed;
    }
  } catch {
    // Seed initial state on first boot or cold container
  }

  const seeded = createInitialSnapshot();
  globalThis.__cctvnowStore = seeded;
  await writeServerStore(seeded);
  return seeded;
}

export async function writeServerStore(snapshot: StoreSnapshot): Promise<StoreSnapshot> {
  globalThis.__cctvnowStore = snapshot;
  try {
    await fs.writeFile(STORE_FILE_PATH, JSON.stringify(snapshot), 'utf-8');
  } catch {
    // Ignore fs errors on read-only environments; memory store remains active
  }
  return snapshot;
}
