import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';
import { Buffer } from 'buffer';
import type { Plan, Verified } from './plan';

const ACTIVE = 'dose.active';
const SESSIONS = 'dose.sessions';
const ROOT = `${RNFS.DocumentDirectoryPath}/dose-plans`;
export type Installed = { plan: Plan; hash: string; directory: string; installedAt: number };

export async function loadActive(): Promise<Installed | null> {
  const raw = await AsyncStorage.getItem(ACTIVE);
  if (!raw) return null;
  try { return JSON.parse(raw) as Installed; } catch { return null; }
}

export async function installPlan(bundle: Verified): Promise<string> {
  const current = await loadActive();
  if (current) {
    if (bundle.plan.caseId !== current.plan.caseId) throw new Error('Wrong case');
    if (bundle.plan.revision < current.plan.revision) throw new Error('Older revision');
    if (bundle.plan.revision === current.plan.revision) {
      if (bundle.hash !== current.hash) throw new Error('Different plan with the same revision');
      return 'This revision is already installed';
    }
  }
  await RNFS.mkdir(ROOT);
  const directory = `${ROOT}/r${bundle.plan.revision}-${Date.now()}`;
  await RNFS.mkdir(directory);
  try {
    for (const [name, bytes] of Object.entries(bundle.files)) await RNFS.writeFile(`${directory}/${name}`, Buffer.from(bytes).toString('base64'), 'base64');
    const installed = { plan: bundle.plan, hash: bundle.hash, directory, installedAt: Date.now() };
    await AsyncStorage.setItem(ACTIVE, JSON.stringify(installed));
    if (current && current.directory !== directory) await RNFS.unlink(current.directory).catch(() => undefined);
    return 'Signed plan installed';
  } catch (error) {
    await RNFS.unlink(directory).catch(() => undefined);
    throw error;
  }
}

export async function imagePath(installed: Installed | null, name: 'old.jpg' | 'new.jpg') {
  return installed ? `file://${installed.directory}/${name}` : null;
}

export async function loadSessions(): Promise<any[]> {
  try { return JSON.parse((await AsyncStorage.getItem(SESSIONS)) ?? '[]'); } catch { return []; }
}

export async function saveSession(session: any) {
  const all = await loadSessions();
  const next = [session, ...all.filter((x) => x.id !== session.id)].slice(0, 40);
  await AsyncStorage.setItem(SESSIONS, JSON.stringify(next));
}

export async function readMedia(installed: Installed, name: string) {
  return `${installed.directory}/${name}`;
}
