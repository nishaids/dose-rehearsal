import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Image, PermissionsAndroid, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import RNFS from 'react-native-fs';
import Sound from 'react-native-sound';
import Recorder from 'react-native-nitro-sound';
import notifee, { EventType } from '@notifee/react-native';
import { keepLocalCopy, pick, saveDocuments } from '@react-native-documents/picker';
import { Buffer } from 'buffer';
import { CASE_ID, isEligible, score, verifyBundle } from './src/plan';
import { imagePath, installPlan, loadActive, loadSessions, readMedia, saveSession, type Installed } from './src/storage';
import { scheduleReminder } from './src/reminders';
import { API_BASE_URL, GOOGLE_WEB_CLIENT_ID } from './src/authConfig';

Sound.setCategory('Playback');

type Screen = 'home' | 'pack' | 'amount' | 'time' | 'feedback' | 'guide' | 'help' | 'hand' | 'staff';
type Session = { id: string; caseId: string; revision: number; practiceDate: string; role: 'patient' | 'caregiver'; consent: boolean; attempts: any[]; help: string[]; reopened24h: boolean };
const COLORS = { ink: '#183e33', paper: '#f6f3e9', sage: '#e5e8d9', white: '#fffefa', gold: '#e6c875', muted: '#6b7568', red: '#a4453c' };
const labels: Record<string, string> = { extra_old_pack: 'Both packs were selected. Use only the current pack.', wrong_pack: 'That is the old pack. Choose the current pack.', wrong_amount: 'The tablet count does not match the plan.', wrong_time: 'Check whether the plan says morning or evening.', unsure: 'It is okay to ask the care team.', skip: 'The guide is ready when you are.' };

export default function App() {
  const [installed, setInstalled] = useState<Installed | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [message, setMessage] = useState('');
  const [pack, setPack] = useState('');
  const [amount, setAmount] = useState(0);
  const [issues, setIssues] = useState<string[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [practiceDate, setPracticeDate] = useState(new Date().toISOString().slice(0, 10));
  const [large, setLarge] = useState(false);
  const [slow, setSlow] = useState(false);
  const [caregiver, setCaregiver] = useState(false);
  const [remind, setRemind] = useState(false);
  const [questionDays, setQuestionDays] = useState(7);
  const [questionPath, setQuestionPath] = useState('');
  const [questionConsent, setQuestionConsent] = useState(false);
  const [recording, setRecording] = useState(false);
  const recordingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [revisionImage, setRevisionImage] = useState<{ old: string | null; newer: string | null }>({ old: null, newer: null });

  const refresh = useCallback(async () => {
    const active = await loadActive();
    setInstalled(active);
    setSessions(await loadSessions());
    if (active) setRevisionImage({ old: await imagePath(active, 'old.jpg'), newer: await imagePath(active, 'new.jpg') });
    const reminder = await AsyncStorage.getItem('dose.remind');
    setRemind(reminder === 'true');
    if (reminder === 'true' && active) await scheduleReminder(active, true);
    const consent = await AsyncStorage.getItem('dose.questionConsent');
    setQuestionConsent(consent === 'true');
    setQuestionDays(Number(await AsyncStorage.getItem('dose.questionDays') ?? 7));
    if (active) {
      const path = `${RNFS.DocumentDirectoryPath}/question-new-${active.plan.revision}.m4a`;
      setQuestionPath(await RNFS.exists(path) ? path : '');
    }
  }, []);

  useEffect(() => { refresh().catch((e) => setMessage(String(e))); }, [refresh]);
  useEffect(() => {
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
    AsyncStorage.getItem('dose.authToken').then(async (token) => {
      if (!token) return setAuthToken(null);
      try {
        const response = await fetch(`${API_BASE_URL}/api/mobile/me`, { headers: { Authorization: `Bearer ${token}` } });
        if (!response.ok) throw new Error('Session expired');
        setAuthToken(token);
      } catch {
        await AsyncStorage.multiRemove(['dose.authToken', 'dose.authUser']);
        setAuthToken(null);
      }
    }).catch(() => setAuthToken(null));
  }, []);
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'home') return false;
      setScreen(screen === 'time' ? 'amount' : screen === 'amount' ? 'pack' : 'home');
      return true;
    });
    return () => listener.remove();
  }, [screen]);
  useEffect(() => {
    RNFS.readDir(RNFS.DocumentDirectoryPath).then(async (entries) => {
      const cutoff = Date.now() - questionDays * 86400000;
      for (const e of entries) if (e.name.startsWith('question-new-') && e.mtime && new Date(e.mtime).getTime() < cutoff) await RNFS.unlink(e.path).catch(() => undefined);
    }).catch(() => undefined);
  }, [questionDays]);

  const active = !!installed && isEligible(installed.plan, practiceDate);
  const signInGoogle = async () => {
    setAuthBusy(true); setMessage('');
    try {
      if (!GOOGLE_WEB_CLIENT_ID) throw new Error('Google sign-in needs a Web OAuth client ID in src/authConfig.ts');
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const result = await GoogleSignin.signIn();
      const idToken = result.type === 'success' ? result.data.idToken : null;
      if (!idToken) throw new Error('Google did not return an ID token');
      const response = await fetch(`${API_BASE_URL}/api/mobile/oauth/google`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-dose-action': 'local' },
        body: JSON.stringify({ id_token: idToken }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.detail ?? 'Sign-in failed');
      await AsyncStorage.setItem('dose.authToken', payload.accessToken);
      await AsyncStorage.setItem('dose.authUser', JSON.stringify(payload.user));
      setAuthToken(payload.accessToken);
    } catch (e: any) { setMessage(e?.message ?? 'Google sign-in failed'); }
    finally { setAuthBusy(false); }
  };
  const signOut = async () => {
    try {
      if (authToken) await fetch(`${API_BASE_URL}/api/mobile/logout`, {
        method: 'POST', headers: { 'x-dose-action': 'local', Authorization: `Bearer ${authToken}` },
      });
      await GoogleSignin.signOut().catch(() => undefined);
      await AsyncStorage.multiRemove(['dose.authToken', 'dose.authUser']);
      setAuthToken(null); setScreen('home');
    } catch (e: any) { setMessage(e?.message ?? 'Could not sign out'); }
  };
  const cue = useCallback(async (name: string) => {
    if (!installed) return;
    try {
      const file = await readMedia(installed, name);
      const sound = new Sound(file, '', (error) => {
        if (error) { setMessage('Audio unavailable'); sound.release(); return; }
        if (slow) sound.setSpeed(0.8);
        sound.play(() => sound.release());
      });
    } catch { setMessage('Audio unavailable'); }
  }, [installed, slow]);

  useEffect(() => {
    const listener = notifee.onForegroundEvent(({ type }) => {
      if (type === EventType.PRESS) { setScreen('guide'); cue('guide.audio'); }
    });
    notifee.getInitialNotification().then((initial) => { if (initial) { setScreen('guide'); cue('guide.audio'); } }).catch(() => undefined);
    return listener;
  }, [cue]);

  const save = useCallback(async (next: Session) => {
    await saveSession(next);
    setSession(next);
    setSessions(await loadSessions());
  }, []);

  const beginSession = useCallback((): Session => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, caseId: CASE_ID,
    revision: installed!.plan.revision, practiceDate, role: caregiver ? 'caregiver' : 'patient',
    consent: caregiver, attempts: [], help: [], reopened24h: Date.now() - installed!.installedAt >= 86400000,
  }), [caregiver, installed, practiceDate]);

  const go = useCallback(async (next: Screen) => {
    if (next === 'guide' && installed && !session) await save(beginSession());
    setScreen(next);
    const names: Partial<Record<Screen, string>> = { pack: 'pack.wav', amount: 'amount.wav', time: 'time.wav', help: 'help.wav', guide: 'guide.audio' };
    if (names[next]) cue(names[next]!);
  }, [beginSession, cue, installed, save, session]);

  const finish = useCallback(async (choice: string, time: string) => {
    if (!installed) return;
    const next = session ?? beginSession();
    const answer: any = { choice };
    if (!['skip', 'unsure'].includes(choice)) { answer.amount = amount; answer.time = time; }
    next.attempts = [...next.attempts, answer];
    await save(next);
    const result = score(installed.plan, choice, amount, time);
    setIssues(result);
    go(choice === 'skip' || result.length === 0 ? 'guide' : 'feedback');
  }, [amount, beginSession, go, installed, save, session]);

  const importPlan = useCallback(async () => {
    try {
      const selected = await pick({ type: ['*/*'], allowVirtualFiles: false });
      const file = selected[0];
      if (!file) return;
      const local = await keepLocalCopy({ files: [{ uri: file.uri, fileName: file.name ?? 'dose-plan.dose' }], destination: 'cachesDirectory' });
      if (local[0].status === 'error') throw new Error(local[0].copyError ?? 'Could not read the selected file');
      const raw = await RNFS.readFile(local[0].localUri, 'base64');
      const verified = verifyBundle(new Uint8Array(Buffer.from(raw, 'base64')));
      const result = await installPlan(verified);
      setMessage(result);
      await refresh();
      setSession(null);
      setScreen('staff');
    } catch (e: any) {
      if (e?.code === 'DOCUMENT_PICKER_CANCELED') return;
      setMessage(e?.message ?? 'Plan import failed');
    }
  }, [refresh]);

  const exportSummary = async (item: Session) => {
    try {
      const path = `${RNFS.CachesDirectoryPath}/practice-${item.id}.json`;
      await RNFS.writeFile(path, JSON.stringify(item, null, 2), 'utf8');
      const result = await saveDocuments({ sourceUris: [`file://${path}`], fileName: `practice-${item.id}.json`, mimeType: 'application/json' });
      setMessage(result[0]?.error ? 'Could not save summary' : 'Summary saved for in-person return');
    } catch (e: any) { setMessage(e?.message ?? 'Could not save summary'); }
  };

  const setReminder = async (enabled: boolean) => {
    await AsyncStorage.setItem('dose.remind', String(enabled));
    setRemind(enabled);
    setMessage(await scheduleReminder(installed, enabled));
  };

  const stopQuestionRecording = async () => {
    if (recordingTimer.current) clearTimeout(recordingTimer.current);
    recordingTimer.current = null;
    try {
      const path = await Recorder.stopRecorder();
      setRecording(false);
      setQuestionPath(path);
      setMessage('Question recording saved on this phone');
    } catch (e: any) { setRecording(false); setMessage(e?.message ?? 'Recording could not be saved'); }
  };

  const toggleQuestionRecording = async () => {
    if (recording) { await stopQuestionRecording(); return; }
    if (!questionConsent) { setMessage('Confirm recording consent first'); return; }
    try {
      if (Platform.OS === 'android') {
        const permission = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
        if (permission !== PermissionsAndroid.RESULTS.GRANTED) throw new Error('Microphone permission is required');
      }
      const path = `${RNFS.DocumentDirectoryPath}/question-new-${installed!.plan.revision}.m4a`;
      await RNFS.unlink(path).catch(() => undefined);
      await Recorder.startRecorder(path);
      setQuestionPath(path);
      setRecording(true);
      recordingTimer.current = setTimeout(() => {
        Recorder.stopRecorder().then((saved) => { setQuestionPath(saved); setRecording(false); setMessage('Recording stopped after one minute'); }).catch(() => setRecording(false));
      }, 60000);
      setMessage('Recording question · finish within one minute');
    } catch (e: any) { setMessage(e?.message ?? 'Recording unavailable'); }
  };

  const setQuestionRetention = async (days: number) => {
    setQuestionDays(days);
    await AsyncStorage.setItem('dose.questionDays', String(days));
    const cutoff = Date.now() - days * 86400000;
    const entries = await RNFS.readDir(RNFS.DocumentDirectoryPath).catch(() => []);
    for (const item of entries) if (item.name.startsWith('question-new-') && item.mtime && new Date(item.mtime).getTime() < cutoff) await RNFS.unlink(item.path).catch(() => undefined);
    if (questionPath && !(await RNFS.exists(questionPath))) setQuestionPath('');
  };

  const recordHelp = async (reason: string) => {
    const next = session ?? beginSession();
    next.help = [...next.help, reason];
    await save(next);
    go('hand');
  };

  if (!authToken) return <View style={styles.app}><StatusBar barStyle="dark-content" /><View style={styles.center}>
    <Text style={styles.brand}>DOSE REHEARSAL</Text><Text style={styles.title}>Sign in to continue</Text>
    <Text style={styles.body}>Use your Google account to create or access your patient account.</Text>
    {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
    <Action title={authBusy ? 'Signing in…' : 'Continue with Google'} label="Continue with Google" onPress={() => { if (!authBusy) void signInGoogle(); }} />
  </View></View>;

  return <View style={styles.app}>
    <StatusBar barStyle="dark-content" />
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.topbar}>
        <Action title="←" label="Back" small onPress={() => setScreen(screen === 'time' ? 'amount' : screen === 'amount' ? 'pack' : 'home')} />
        <Text style={styles.brand}>DOSE REHEARSAL</Text>
        <View style={styles.row}><Action title="⚙" label="Plan and settings" small onPress={() => { setMessage(''); setScreen('staff'); }} /><Action title="Sign out" label="Sign out" small onPress={() => { void signOut(); }} /></View>
      </View>
      {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
      {!active && screen !== 'staff' ? <View style={styles.center}>
        <Text style={styles.title}>A guide is waiting</Text><Text style={styles.body}>Import the signed plan from your care team before practice.</Text>
        <Action title="Import care plan" label="Import care plan" onPress={() => setScreen('staff')} />
      </View> : null}
      {active && screen === 'home' && <View style={styles.center}>
        <Text style={styles.title}>Meena’s medicine</Text>
        <View style={styles.packRow}><PackImage uri={revisionImage.old} label="Old pack" /><PackImage uri={revisionImage.newer} label="Current pack" /></View>
        <Text style={styles.body}>Choose practice or listen to the guide.</Text>
        <View style={styles.row}><Action title="☞" label="Practice" onPress={() => { setSession(beginSession()); go('pack'); }} /><Action title="▶" label="Listen to guide" onPress={() => go('guide')} /></View>
        <Text style={styles.body}>Revision {installed?.plan.revision} · saved on this phone</Text>
      </View>}
      {active && screen === 'pack' && <View style={styles.center}>
        <Text style={styles.title}>Choose the current pack</Text>
        <View style={styles.packRow}>{(session?.attempts.length ? ['new', 'old'] : ['old', 'new']).map((id) => <PackImage key={id} uri={id === 'new' ? revisionImage.newer : revisionImage.old} label={id === 'new' ? 'Current pack' : 'Old pack'} onPress={() => { setPack(id); go('amount'); }} />)}</View>
        <Action title="▣ ▣" label="Both packs" onPress={() => { setPack('both'); go('amount'); }} />
        <SkipButtons onUnknown={() => finish('unsure', '')} onSkip={() => finish('skip', '')} />
      </View>}
      {active && screen === 'amount' && <View style={styles.center}>
        <Text style={styles.title}>How many tablets?</Text><View style={styles.row}>{[1, 2, 3].map((n) => <Action key={n} title={'●'.repeat(n)} label={`${n} tablet${n > 1 ? 's' : ''}`} onPress={() => { setAmount(n); go('time'); }} />)}</View>
        <SkipButtons onUnknown={() => finish('unsure', '')} onSkip={() => finish('skip', '')} />
      </View>}
      {active && screen === 'time' && <View style={styles.center}>
        <Text style={styles.title}>What time of day?</Text><View style={styles.row}><Action title="☀" label="Morning" onPress={() => finish(pack, 'morning')} /><Action title="☾" label="Evening" onPress={() => finish(pack, 'evening')} /></View>
        <SkipButtons onUnknown={() => finish('unsure', '')} onSkip={() => finish('skip', '')} />
      </View>}
      {active && screen === 'feedback' && <View style={styles.center}>
        <Text style={styles.title}>Let’s check together</Text><Text style={styles.body}>{issues.map((i) => labels[i] ?? i).join('\n')}</Text>
        {revisionImage.newer ? <Image source={{ uri: revisionImage.newer }} style={styles.focusImage} resizeMode="contain" /> : null}
        <View style={styles.row}><Action title="↻" label="Try again" onPress={() => go('pack')} /><Action title="▶" label="Listen to guide" onPress={() => go('guide')} /></View>
      </View>}
      {active && screen === 'guide' && <View style={styles.center}>
        <Text style={styles.title}>Your guide</Text>{revisionImage.newer ? <Image source={{ uri: revisionImage.newer }} style={styles.focusImage} resizeMode="contain" /> : null}
        <Text style={styles.dots}>{'●'.repeat(installed!.plan.amount ?? 1)}</Text><Text style={styles.big}>{installed?.plan.time === 'morning' ? '☀' : '☾'}</Text>
        {installed?.plan.food ? <Text style={styles.big}>{installed.plan.food === 'after' ? '🍽 → 💊' : '💊 → 🍽'}</Text> : null}
        <Action title="▶" label="Play Tamil guide" onPress={() => cue('guide.audio')} />
        <Action title="Practice again" label="Practice again" onPress={() => { setSession(beginSession()); go('pack'); }} />
      </View>}
      {active && screen === 'help' && <View style={styles.center}>
        <Text style={styles.title}>Ask for help</Text>{['unsure', 'old_plan', 'missing_pack', 'cost', 'staff'].map((x, i) => <Action key={x} title={['?', '↶', '□', '♧', '✋'][i]} label={['I am not sure', 'I have the old plan', 'I cannot find the pack', 'I need help with cost', 'Call the care team'][i]} onPress={() => recordHelp(x)} />)}
      </View>}
      {screen === 'staff' && <View>
        <Text style={styles.title}>Plan and settings</Text><Text style={styles.body}>Installed revision {installed?.plan.revision ?? '—'} · {installed?.plan.status ?? 'Awaiting file'}</Text>
        <Action title="Import signed plan" label="Import signed plan" onPress={importPlan} />
        <Action title="Open patient view" label="Open patient view" onPress={() => setScreen('home')} />
        {installed && <>
          <Text style={styles.section}>Practice settings</Text><TextInput value={practiceDate} onChangeText={setPracticeDate} style={styles.input} placeholder="YYYY-MM-DD" />
          <Text style={styles.body}>{isEligible(installed.plan, practiceDate) ? 'Practice date is within the plan dates' : 'Date is outside the active plan dates'}</Text>
          <Action title={caregiver ? '✓ Caregiver session consented' : 'Caregiver session'} label="Toggle caregiver session consent" onPress={() => setCaregiver(!caregiver)} />
          <Text style={styles.section}>Reminder</Text><Text style={styles.body}>Plan clock: {installed.plan.clock ?? 'not configured'} · fixed zone: Asia/Kolkata</Text>
          <Action title={remind ? 'Disable private reminder' : 'Enable private reminder'} label={remind ? 'Disable private reminder' : 'Enable private reminder'} onPress={() => setReminder(!remind)} />
          <Text style={styles.section}>Accessibility</Text><Action title={large ? 'Use standard pictures' : 'Enlarge pictures'} label="Toggle picture size" onPress={() => setLarge(!large)} /><Action title={slow ? 'Normal playback' : 'Slow playback'} label="Toggle slow playback" onPress={() => setSlow(!slow)} />
          <Text style={styles.section}>Question recording</Text><View style={styles.row}>{[1, 7, 30].map((n) => <Action key={n} title={`${n} days`} label={`Delete after ${n} days`} small onPress={() => setQuestionRetention(n)} />)}</View>
          <Action title={questionConsent ? '✓ Consent recorded' : 'I consent to a recording'} label="Consent to record a question" onPress={async () => { const allowed = !questionConsent; setQuestionConsent(allowed); await AsyncStorage.setItem('dose.questionConsent', String(allowed)); if (!allowed && recording) await stopQuestionRecording(); }} />
          {questionConsent ? <Action title={recording ? 'Finish recording' : 'Record question'} label={recording ? 'Finish recording' : 'Record question'} onPress={toggleQuestionRecording} /> : null}
          {questionPath ? <View style={styles.row}><Action title="▶" label="Replay question" onPress={() => { const player = new Sound(questionPath, '', (e) => { if (!e) player.play(() => player.release()); }); }} /><Action title="Delete" label="Delete question" onPress={async () => { await RNFS.unlink(questionPath).catch(() => undefined); setQuestionPath(''); }} /></View> : null}
          <Text style={styles.section}>Local practice summaries</Text>
          {sessions.map((s) => <View style={styles.session} key={s.id}><Text style={styles.body}>{s.role} · revision {s.revision} · {s.practiceDate}</Text>{s.attempts.map((a: any, i: number) => <Text style={styles.small} key={`${s.id}-${i}`}>{i ? 'Retry' : 'First'} · {s.revision === installed.plan.revision && installed.plan.status === 'active' ? (score(installed.plan, a.choice, a.amount ?? 0, a.time ?? '').map((d) => labels[d] ?? d).join(', ') || 'Matched') : 'See this revision at the workstation'}</Text>)}<Text style={styles.small}>Self-reported help: {s.help.join(', ') || 'none'}</Text><Action title="Return this summary" label="Return this summary" small onPress={() => exportSummary(s)} /></View>)}
        </>}
      </View>}
      {active && screen !== 'staff' && <View style={styles.footer}>
        <Action title="🔊" label="Replay prompt" small onPress={() => cue(({ pack: 'pack.wav', amount: 'amount.wav', time: 'time.wav', help: 'help.wav' } as any)[screen] ?? 'guide.audio')} />
        <Action title="✋" label="Help" small onPress={() => go('help')} />
        <Action title={large ? 'A−' : 'A+'} label="Toggle larger pictures" small onPress={() => setLarge(!large)} />
        <Action title={slow ? '▶' : '🐢'} label="Toggle slower speech" small onPress={() => setSlow(!slow)} />
      </View>}
    </ScrollView>
  </View>;
}

function Action({ title, label, onPress, small = false }: { title: string; label: string; onPress: () => void; small?: boolean }) {
  return <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.action, small && styles.actionSmall]}><Text style={[styles.actionText, small && styles.actionTextSmall]}>{title}</Text></TouchableOpacity>;
}
function PackImage({ uri, label, onPress }: { uri: string | null; label: string; onPress?: () => void }) {
  const content = <>{uri ? <Image source={{ uri }} style={styles.packImage} resizeMode="contain" /> : <View style={styles.imagePlaceholder}><Text style={styles.dots}>●</Text></View>}<Text style={styles.imageLabel}>{label}</Text></>;
  return onPress ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.packCard}>{content}</TouchableOpacity> : <View style={styles.packCard}>{content}</View>;
}
function SkipButtons({ onUnknown, onSkip }: { onUnknown: () => void; onSkip: () => void }) { return <View style={styles.row}><Action title="?" label="I am not sure" onPress={onUnknown} /><Action title="⇥" label="Skip to the guide" onPress={onSkip} /></View>; }

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: COLORS.paper }, page: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 34 },
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }, brand: { color: COLORS.ink, fontSize: 13, letterSpacing: 2, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 490, gap: 16 }, title: { color: COLORS.ink, fontSize: 28, fontWeight: '700', textAlign: 'center', marginTop: 12 }, body: { color: COLORS.ink, fontSize: 17, lineHeight: 25, textAlign: 'center', marginVertical: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 12, marginVertical: 10 }, packRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, width: '100%' },
  action: { minWidth: 68, minHeight: 64, borderRadius: 18, backgroundColor: COLORS.sage, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 9, margin: 3 }, actionSmall: { minWidth: 48, minHeight: 44, borderRadius: 14, paddingHorizontal: 11 }, actionText: { color: COLORS.ink, fontSize: 23, fontWeight: '600', textAlign: 'center' }, actionTextSmall: { fontSize: 18 },
  packCard: { width: '47%', minHeight: 185, borderRadius: 22, backgroundColor: COLORS.white, padding: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e6e1d4' }, packImage: { width: '100%', height: 138 }, imagePlaceholder: { height: 138, alignItems: 'center', justifyContent: 'center' }, dots: { color: COLORS.ink, fontSize: 32, letterSpacing: 5 }, imageLabel: { color: COLORS.ink, fontSize: 15, fontWeight: '600', marginTop: 8 }, focusImage: { width: '75%', height: 240, borderRadius: 20 }, big: { fontSize: 34 },
  footer: { borderTopWidth: 1, borderColor: '#ddd9cc', paddingTop: 10, flexDirection: 'row', justifyContent: 'space-around', flexWrap: 'wrap' }, message: { color: COLORS.ink, backgroundColor: '#e5e8d9', padding: 12, borderRadius: 12, marginBottom: 10, fontSize: 15 }, input: { width: '100%', borderWidth: 1, borderColor: '#adb7a8', borderRadius: 12, padding: 12, backgroundColor: COLORS.white, color: COLORS.ink, fontSize: 18 }, section: { color: COLORS.ink, fontSize: 20, fontWeight: '700', marginTop: 22, marginBottom: 7 }, session: { backgroundColor: COLORS.white, borderRadius: 14, padding: 12, marginVertical: 7 }, small: { color: COLORS.muted, textAlign: 'center', marginVertical: 3 },
});
