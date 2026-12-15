import { Unzip, UnzipInflate } from 'fflate';
import { Buffer } from 'buffer';
import { p256 } from '@noble/curves/nist.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { issuerDerBase64 } from './trust.generated';

export const CASE_ID = 'f18457a2-89b9-48bf-b95b-af661b258810';
export const MEDIA = ['old.jpg', 'new.jpg', 'guide.audio', 'pack.wav', 'amount.wav', 'time.wav', 'help.wav', 'change.wav', 'success.wav'];

export type Plan = {
  schema: number; issuer: string; caseId: string; revision: number; status: 'active' | 'withdrawn';
  zone: string; clock: string | null; pack: string | null; amount: number | null;
  time: string | null; food: string | null; start: string | null; end: string | null;
  media: Record<string, string>; packs: { old: 'stopped'; new: 'current' }; audioSha256: string | null;
};
export type Verified = { plan: Plan; files: Record<string, Uint8Array>; hash: string };

export const hashHex = (b: Uint8Array) => bytesToHex(sha256(b));
const sha = hashHex;
const join = (parts: Uint8Array[], size: number) => {
  const out = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) { out.set(part, offset); offset += part.length; }
  return out;
};
const validMedia = (name: string, b: Uint8Array) => {
  if (b.length <= 16) return false;
  if (name.endsWith('.jpg')) return b[0] === 0xff && b[1] === 0xd8;
  if (name.endsWith('.wav')) return Buffer.from(b.subarray(0, 4)).toString() === 'RIFF' && Buffer.from(b.subarray(8, 12)).toString() === 'WAVE';
  return Buffer.from(b.subarray(0, 4)).toString() === 'RIFF' || Buffer.from(b.subarray(0, 3)).toString() === 'ID3' || b[0] === 0xff;
};

export function verifyBundle(zipBytes: Uint8Array): Verified {
  if (zipBytes.length > 12_000_000) throw new Error('Plan bundle is too large');
  if (!issuerDerBase64) throw new Error('Device trust key is missing. Run the setup/provision step and rebuild the app.');
  const archive: Record<string, Uint8Array> = {};
  const allowed = new Set([...MEDIA, 'manifest.json', 'signature.der', 'reminder.wav']);
  let totalBytes = 0;
  let fileCount = 0;
  const unzip = new Unzip((file) => {
    if (!allowed.has(file.name) || file.name.endsWith('/') || archive[file.name]) throw new Error('Plan contains an unexpected or duplicate file');
    if (file.originalSize !== undefined && file.originalSize > 8_000_000) throw new Error('Plan media is too large');
    fileCount += 1;
    const parts: Uint8Array[] = [];
    let length = 0;
    file.ondata = (error, data, final) => {
      if (error) throw error;
      length += data.length;
      totalBytes += data.length;
      if (length > 8_000_000 || totalBytes > 12_000_000) throw new Error('Plan media is too large');
      parts.push(data);
      if (final) archive[file.name] = join(parts, length);
    };
    file.start();
  });
  unzip.register(UnzipInflate);
  unzip.push(zipBytes, true);
  if (Object.keys(archive).length !== fileCount) throw new Error('Plan archive is truncated');
  const manifestBytes = archive['manifest.json'];
  const signature = archive['signature.der'];
  if (!manifestBytes || !signature) throw new Error('Plan is missing its signed manifest');
  if (manifestBytes.length > 16_000) throw new Error('Plan manifest is too large');
  const spki = Buffer.from(issuerDerBase64, 'base64');
  const p256Header = Buffer.from('3059301306072a8648ce3d020106082a8648ce3d030107034200', 'hex');
  if (spki.length !== 91 || p256Header.some((v, i) => spki[i] !== v) || spki[26] !== 0x04) throw new Error('Unsupported issuer key');
  let validSignature = false;
  try { validSignature = p256.verify(signature, manifestBytes, spki.subarray(26), { format: 'der', lowS: false }); } catch { validSignature = false; }
  if (!validSignature) throw new Error('Issuer signature failed');
  let plan: Plan;
  try { plan = JSON.parse(Buffer.from(manifestBytes).toString('utf8')); } catch { throw new Error('Plan manifest is invalid JSON'); }
  const manifestKeys = ['schema', 'issuer', 'caseId', 'revision', 'status', 'zone', 'clock', 'pack', 'amount', 'time', 'food', 'start', 'end', 'media', 'packs', 'audioSha256'];
  if (Object.keys(plan as any).length !== manifestKeys.length || Object.keys(plan as any).some((k) => !manifestKeys.includes(k))) throw new Error('Plan manifest fields are invalid');
  if (plan.schema !== 1 || plan.issuer !== 'tech-phantoms-demo' || plan.caseId !== CASE_ID || !Number.isInteger(plan.revision) || plan.revision < 1) throw new Error('Wrong case, issuer, or schema');
  if (plan.zone !== 'Asia/Kolkata' || !['active', 'withdrawn'].includes(plan.status)) throw new Error('Unsupported plan status or time zone');
  if (plan.packs?.old !== 'stopped' || plan.packs?.new !== 'current') throw new Error('Plan pack definitions are invalid');
  const files: Record<string, Uint8Array> = {};
  for (const [name, bytes] of Object.entries(archive)) if (name !== 'manifest.json' && name !== 'signature.der') files[name] = bytes;
  const expected = plan.status === 'active' ? new Set([...MEDIA, ...(files['reminder.wav'] ? ['reminder.wav'] : [])]) : new Set<string>();
  if (Object.keys(files).length !== expected.size || Object.keys(files).some((n) => !expected.has(n))) throw new Error('Plan media set is invalid');
  const total = Object.values(files).reduce((sum, b) => sum + b.length, 0);
  if (total > 12_000_000 || Object.values(files).some((b) => b.length > 8_000_000)) throw new Error('Plan media is too large');
  const hashes = plan.media ?? {};
  if (Object.keys(hashes).length !== Object.keys(files).length) throw new Error('Plan media hashes are incomplete');
  for (const [name, bytes] of Object.entries(files)) {
    if (hashes[name] !== sha(bytes)) throw new Error(`Damaged media: ${name}`);
    if (!validMedia(name, bytes)) throw new Error(`Invalid media type: ${name}`);
  }
  if (plan.status === 'active') {
    if (plan.pack !== 'new' || !Number.isInteger(plan.amount) || plan.amount! < 1 || plan.amount! > 3 || !['morning', 'evening'].includes(plan.time ?? '') || plan.audioSha256 !== hashes['guide.audio']) throw new Error('Active plan instructions are incomplete');
    if (plan.food !== null && !['before', 'after'].includes(plan.food ?? '')) throw new Error('Plan food cue is invalid');
    if (plan.clock !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(plan.clock ?? '')) throw new Error('Plan clock is invalid');
    for (const d of [plan.start, plan.end]) if (d !== null && !/^\d{4}-\d{2}-\d{2}$/.test(d ?? '')) throw new Error('Plan date is invalid');
    if (plan.start && plan.end && plan.start > plan.end) throw new Error('Plan dates are reversed');
  }
  return { plan, files, hash: sha(manifestBytes) };
}

export function score(plan: Plan, choice: string, amount: number, time: string): string[] {
  if (choice === 'skip' || choice === 'unsure') return [choice];
  const issues: string[] = [];
  if (choice === 'both') issues.push('extra_old_pack');
  else if (choice === 'old') issues.push('wrong_pack');
  if (amount !== plan.amount) issues.push('wrong_amount');
  if (time !== plan.time) issues.push('wrong_time');
  return issues;
}

export function isEligible(p: Plan, date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [year, month, day] = date.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) return false;
  return p.status === 'active' && (!p.start || date >= p.start) && (!p.end || date <= p.end);
}
