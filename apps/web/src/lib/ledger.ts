import { MissionInput, SynthesisResult, synthesize } from './api';

export interface LedgerEntry { index: number; time: string; label: string; mission: MissionInput; resultHash: string; prevHash: string; hash: string }
const KEY = 'gravityos-ledger';

const canon = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(canon).join(',')}]`
  : v && typeof v === 'object' ? `{${Object.keys(v as object).sort().map((k) => `${JSON.stringify(k)}:${canon((v as any)[k])}`).join(',')}}`
  : JSON.stringify(v);

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const loadLedger = (): LedgerEntry[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const save = (l: LedgerEntry[]) => localStorage.setItem(KEY, JSON.stringify(l));

const link = (e: Omit<LedgerEntry, 'hash'>) => sha256(canon(e));

export async function seal(label: string, mission: MissionInput, result: SynthesisResult): Promise<LedgerEntry[]> {
  const ledger = loadLedger();
  const prevHash = ledger.length ? ledger[ledger.length - 1].hash : '0'.repeat(64);
  const base = { index: ledger.length, time: new Date().toISOString(), label, mission, resultHash: await sha256(canon(result)), prevHash };
  const next = [...ledger, { ...base, hash: await link(base) }];
  save(next);
  return next;
}

export interface Verification { chainOk: boolean; brokenAt: number | null; reproduced: boolean | null; detail: string }

/** Re-checks the hash chain, and (optionally) re-runs the engine to confirm the stored result reproduces. */
export async function verify(entry?: LedgerEntry): Promise<Verification> {
  const ledger = loadLedger();
  let prev = '0'.repeat(64);
  for (const e of ledger) {
    const { hash, ...rest } = e;
    if (e.prevHash !== prev || (await link(rest)) !== hash) return { chainOk: false, brokenAt: e.index, reproduced: null, detail: `Chain broken at entry ${e.index}.` };
    prev = hash;
  }
  if (!entry) return { chainOk: true, brokenAt: null, reproduced: null, detail: `Chain of ${ledger.length} entries is intact.` };
  try {
    const again = await sha256(canon(await synthesize(entry.mission)));
    const same = again === entry.resultHash;
    return { chainOk: true, brokenAt: null, reproduced: same, detail: same ? 'Engine reproduces the sealed result exactly.' : 'Engine output differs from the sealed result: the engine or its assumptions changed.' };
  } catch (e: any) {
    return { chainOk: true, brokenAt: null, reproduced: null, detail: `Chain intact, but the engine could not be reached: ${e.message}` };
  }
}
