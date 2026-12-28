import { useSyncExternalStore } from "react";
import { buildSeed } from "./seed";
import type { Db, Lang, Role } from "./types";

/*
 * Phase 1 demo store. Everything lives in the browser (localStorage).
 * Phase 2 replaces `mutate` and the readers with calls to the real API.
 */
const KEY = "impactconnect-demo-v1";
const fresh = (): Db => structuredClone(buildSeed());

const serverSnapshot: Db = fresh();
let state: Db = serverSnapshot;
let ready = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: the demo keeps working in memory */
  }
}

/** Load saved demo data once the page is running in the browser. */
export function hydrateStore() {
  if (ready) return;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Db;
      if (parsed.version === serverSnapshot.version) state = parsed;
    }
  } catch {
    /* ignore unreadable saved data */
  }
  ready = true;
  emit();
}

export const getDb = () => state;

export const ROLE_ACTOR: Record<Role, string> = {
  public: "Public visitor",
  ngo: "Asha Demo",
  company: "Anita Demo",
  donor: "Demo Donor",
  beneficiary: "Beneficiary",
  admin: "Demo Admin",
  verifier: "Demo Field Verifier",
};

export const uid = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
export const nowIso = () => new Date().toISOString();

export interface AuditInput {
  action: string;
  entity: string;
  summary?: string;
}
export interface NotifyInput {
  to: Role;
  title: string;
  body: string;
  section: string;
}

/** Apply a change, and optionally record an audit entry and a notification. */
export function mutate(fn: (db: Db) => void, audit?: AuditInput, notify?: NotifyInput) {
  const next = structuredClone(state);
  fn(next);
  const at = nowIso();
  if (audit) {
    next.audit.unshift({
      id: uid("aud"),
      actor: ROLE_ACTOR[next.session.role],
      action: audit.action,
      entity: audit.entity,
      at,
      summary: audit.summary ?? "",
    });
  }
  if (notify) {
    next.notifications.unshift({ id: uid("ntf"), ...notify, at, read: false });
  }
  state = next;
  persist();
  emit();
}

export function setRole(role: Role) {
  mutate(
    (db) => {
      db.session.role = role;
    },
    role === "public" ? undefined : { action: "Signed in", entity: "User session", summary: `Role: ${role}` },
  );
}
export function setLang(lang: Lang) {
  mutate((db) => {
    db.session.lang = lang;
  });
}
export function resetDemo() {
  const lang = state.session.lang;
  state = fresh();
  state.session.lang = lang;
  persist();
  emit();
}

export function useDb(): Db {
  return useSyncExternalStore(subscribe, () => state, () => serverSnapshot);
}
/** False during server rendering and the first paint, true once saved demo data is loaded. */
export function useReady(): boolean {
  return useSyncExternalStore(subscribe, () => ready, () => false);
}
