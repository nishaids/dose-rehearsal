import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, PermissionsAndroid, Platform, StatusBar, TouchableOpacity, View } from 'react-native';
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
import { scheduleReminder, syncDoseReminders } from './src/reminders';
import { GOOGLE_WEB_CLIENT_ID } from './src/authConfig';
import { request, type Draft, type Dose, type Overview, type Plan, type Pref, type Progress } from './src/api';
import { C, setTextScale } from './src/theme';
import { Text } from './src/ui';
import { t, type Lang } from './src/i18n';
import type { Contact, Ctx, RegisteredPack, Stock, User } from './src/ctx';
import { VoiceScreen } from './src/screens/Voice';
import { Welcome, GetStarted, LanguageScreen, AccessScreen, ProfileScreen } from './src/screens/Onboarding';
import { HomeScreen, PlanScreen, MedicinesScreen, MedicineScreen, CurrentScreen, StockScreen, HistoryScreen, CompletedScreen, HelpScreen, SettingsScreen } from './src/screens/Care';
import { AddRxScreen, CaptureScreen, ExtractScreen, ReviewRxScreen, CompareScreen, ReadyScreen, RegisterPackScreen, ScanAllScreen, MatchedScreen } from './src/screens/Rx';
import { TakeScreen, RehearsalScreen, ConfirmScreen } from './src/screens/Routine';
import { ConnectScreen, FamilyScreen, PatientScreen, TimelineScreen, AlertScreen, AssistScreen, ContactsScreen, RemindersScreen } from './src/screens/Network';

Sound.setCategory('Playback');

type Session = { id: string; caseId: string; revision: number; practiceDate: string; role: 'patient' | 'caregiver'; consent: boolean; attempts: any[]; help: string[]; reopened24h: boolean };

const ONBOARDING = new Set(['welcome', 'start', 'language', 'access', 'profile']);
const ROOTS = new Set(['home', 'plan', 'scan-all', 'help']);
const PARENT: Record<string, string> = {
  medicine: 'medicines', current: 'medicines', stock: 'medicines', 'add-rx': 'medicines', capture: 'add-rx', extract: 'add-rx',
  'review-rx': 'add-rx', compare: 'add-rx', ready: 'home', 'register-pack': 'scan-all', 'scan-all': 'home', matched: 'scan-all',
  rehearsal: 'take', confirm: 'take', voice: 'take', history: 'home', completed: 'home', help: 'home', connect: 'family',
  patient: 'family', timeline: 'family', alert: 'family', assist: 'family', contacts: 'family', reminders: 'settings', family: 'home',
};

export default function App() {
  const [booting, setBooting] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [route, setRoute] = useState('welcome');
  const [stack, setStack] = useState<string[]>([]);
  const [params, setParams] = useState<any>({});
  const [message, setMessage] = useState('');
  const [lang, setLangState] = useState<Lang>('en');
  const [large, setLargeState] = useState(false);
  const [slow, setSlowState] = useState(false);
  const [simple, setSimpleState] = useState(false);
  const [bell, setBellState] = useState(false);
  const [profileAge, setProfileAgeState] = useState('');
  const [profilePhone, setProfilePhoneState] = useState('');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [today, setToday] = useState<{ day: string; doses: Dose[] } | null>(null);
  const [history, setHistory] = useState<Progress | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [overviews, setOverviews] = useState<Overview[]>([]);
  const [prefs, setPrefs] = useState<Pref>({ enabled: false, lead_minutes: 15 });
  const [installed, setInstalled] = useState<Installed | null>(null);
  const [revisionImage, setRevisionImage] = useState<{ old: string | null; newer: string | null }>({ old: null, newer: null });
  const [sessions, setSessions] = useState<any[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [stock, setStock] = useState<Stock>({});
  const [registered, setRegistered] = useState<RegisteredPack[]>([]);
  const [helpLog, setHelpLog] = useState<{ reason: string; at: number }[]>([]);
  const [questionConsent, setQuestionConsentState] = useState(false);
  const [questionDays, setQuestionDaysState] = useState(7);
  const [questionPath, setQuestionPath] = useState('');
  const [recording, setRecording] = useState(false);
  const sessionRef = useRef<Session | null>(null);
  const recordingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const routeRef = useRef(route);
  routeRef.current = route;

  const persist = (key: string, value: string) => { AsyncStorage.setItem(key, value).catch(() => undefined); };

  const refreshLocal = useCallback(async () => {
    const active = await loadActive();
    setInstalled(active);
    setSessions(await loadSessions());
    if (active) setRevisionImage({ old: await imagePath(active, 'old.jpg'), newer: await imagePath(active, 'new.jpg') });
    const reminder = await AsyncStorage.getItem('dose.remind');
    if (reminder === 'true' && active) await scheduleReminder(active, true);
  }, []);

  useEffect(() => {
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
    const listener = notifee.onForegroundEvent(({ type }) => {
      if (type === EventType.PRESS) { setRoute('take'); setStack([]); }
    });
    notifee.getInitialNotification().then((initial) => { if (initial) { setRoute('take'); setStack([]); } }).catch(() => undefined);
    (async () => {
      try {
        const keys = ['dose.lang', 'dose.large', 'dose.slow', 'dose.simple', 'dose.remind', 'dose.profileAge', 'dose.profilePhone', 'dose.contacts', 'dose.stock', 'dose.registered', 'dose.helpLog', 'dose.questionConsent', 'dose.questionDays'];
        const entries = await AsyncStorage.multiGet(keys);
        const get = (key: string) => entries.find((entry) => entry[0] === key)?.[1] ?? null;
        const storedLang = get('dose.lang');
        if (storedLang === 'en' || storedLang === 'ta' || storedLang === 'hi') setLangState(storedLang);
        setLargeState(get('dose.large') === 'true');
        setSlowState(get('dose.slow') === 'true');
        setSimpleState(get('dose.simple') === 'true');
        setBellState(get('dose.remind') === 'true');
        setProfileAgeState(get('dose.profileAge') ?? '');
        setProfilePhoneState(get('dose.profilePhone') ?? '');
        setQuestionConsentState(get('dose.questionConsent') === 'true');
        setQuestionDaysState(Number(get('dose.questionDays') ?? 7));
        try { setContacts(JSON.parse(get('dose.contacts') ?? '[]')); } catch { setContacts([]); }
        try { setStock(JSON.parse(get('dose.stock') ?? '{}')); } catch { setStock({}); }
        try { setRegistered(JSON.parse(get('dose.registered') ?? '[]')); } catch { setRegistered([]); }
        try { setHelpLog(JSON.parse(get('dose.helpLog') ?? '[]')); } catch { setHelpLog([]); }
        const storedToken = await AsyncStorage.getItem('dose.authToken');
        if (storedToken) {
          try {
            const me = await request<User>('/api/mobile/me', storedToken);
            setToken(storedToken); setUser(me); setRoute('home');
          } catch {
            await AsyncStorage.multiRemove(['dose.authToken', 'dose.authUser']);
          }
        }
      } catch { /* first launch */ }
      await refreshLocal().catch(() => undefined);
      setBooting(false);
    })();
    return () => listener();
  }, [refreshLocal]);

  const reload = useCallback(async () => {
    const activeToken = token ?? (await AsyncStorage.getItem('dose.authToken'));
    if (!activeToken) return;
    setLoading(true);
    const safe = async <T,>(operation: Promise<T>, fallback: T): Promise<T> => operation.catch(() => fallback);
    const [nextPlan, nextToday, nextHistory, nextDrafts, nextOverviews, nextPrefs] = await Promise.all([
      safe(request<Plan | null>('/api/plans/current', activeToken), null),
      safe(request<{ day: string; doses: Dose[] }>('/api/doses/today', activeToken), null),
      safe(request<Progress>('/api/adherence/history?days=30', activeToken), null),
      safe(request<Draft[]>('/api/prescriptions', activeToken), []),
      safe(request<Overview[]>('/api/caregiver/overview', activeToken), []),
      safe(request<Pref>('/api/reminders/preferences', activeToken), { enabled: false, lead_minutes: 15 }),
    ]);
    setPlan(nextPlan); setToday(nextToday); setHistory(nextHistory); setDrafts(nextDrafts);
    setOverviews(nextOverviews); setPrefs(nextPrefs);
    setLoading(false);
  }, [token]);

  useEffect(() => { if (token) void reload(); }, [token, reload]);

  useEffect(() => {
    setTextScale(large ? 1.22 : 1);
  }, [large]);

  useEffect(() => {
    if (!token) return;
    const linked = overviews.flatMap((overview) => overview.doses.map((dose) => ({ ...dose, ownerLabel: 'Patient ' + overview.patient_id.slice(0, 8) })));
    void syncDoseReminders([...(today?.doses ?? []), ...linked], prefs.lead_minutes, prefs.enabled);
  }, [today, overviews, prefs.enabled, prefs.lead_minutes, token]);

  const navigate = useCallback((next: string, nextParams?: any) => {
    setStack((previous) => [...previous, routeRef.current]);
    setParams(nextParams ?? {});
    setRoute(next);
    setMessage('');
  }, []);
  const back = useCallback(() => {
    setStack((previous) => {
      const copy = [...previous];
      const target = copy.pop();
      setRoute(target ?? PARENT[routeRef.current] ?? 'home');
      setParams({});
      setMessage('');
      return copy;
    });
  }, []);

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (ROOTS.has(routeRef.current) || ONBOARDING.has(routeRef.current)) return false;
      back();
      return true;
    });
    return () => listener.remove();
  }, [back]);

  useEffect(() => {
    if (!booting && !token && !ONBOARDING.has(route)) { setRoute('welcome'); setStack([]); }
  }, [booting, token, route]);

  useEffect(() => {
    if (route === 'history') void reload();
  }, [route, reload]);

  const signIn = useCallback(async () => {
    setAuthBusy(true); setMessage('');
    try {
      if (!GOOGLE_WEB_CLIENT_ID) throw new Error('Google sign-in needs a Web OAuth client ID in src/authConfig.ts');
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const result = await GoogleSignin.signIn();
      const idToken = result.type === 'success' ? result.data.idToken : null;
      if (!idToken) throw new Error('Google did not return an ID token');
      const payload = await request<{ accessToken: string; user: User }>('/api/mobile/oauth/google', null, 'POST', { id_token: idToken });
      await AsyncStorage.setItem('dose.authToken', payload.accessToken);
      await AsyncStorage.setItem('dose.authUser', JSON.stringify(payload.user));
      setToken(payload.accessToken); setUser(payload.user);
      setRoute('home'); setStack([]);
    } catch (error: any) { setMessage(error?.message ?? 'Google sign-in failed'); }
    finally { setAuthBusy(false); }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const activeToken = token ?? (await AsyncStorage.getItem('dose.authToken'));
      if (activeToken) await request('/api/mobile/logout', activeToken, 'POST').catch(() => undefined);
      await GoogleSignin.signOut().catch(() => undefined);
      await AsyncStorage.multiRemove(['dose.authToken', 'dose.authUser']);
      setToken(null); setUser(null); setPlan(null); setToday(null); setHistory(null);
      setDrafts([]); setOverviews([]); setRoute('welcome'); setStack([]); setMessage('');
    } catch (error: any) { setMessage(error?.message ?? 'Could not sign out'); }
  }, [token]);

  const savePrefs = useCallback(async (next: Pref) => {
    await request('/api/reminders/preferences', token, 'POST', next);
    setPrefs(next);
  }, [token]);

  const cue = useCallback(async (name: string) => {
    if (!installed) { setMessage('Import a signed care plan to hear the recorded guide.'); return; }
    try {
      const file = await readMedia(installed, name);
      const sound = new Sound(file, '', (error) => {
        if (error) { setMessage('Audio unavailable'); sound.release(); return; }
        if (slow) sound.setSpeed(0.8);
        sound.play(() => sound.release());
      });
    } catch { setMessage('Audio unavailable'); }
  }, [installed, slow]);

  const playFile = useCallback((path: string) => {
    const player = new Sound(path, '', (error) => {
      if (error) { setMessage('Audio unavailable'); player.release(); return; }
      if (slow) player.setSpeed(0.8);
      player.play(() => player.release());
    });
  }, [slow]);

  const beginSession = useCallback((): Session => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, caseId: CASE_ID,
    revision: installed?.plan.revision ?? 0, practiceDate: new Date().toISOString().slice(0, 10),
    role: 'patient', consent: false, attempts: [], help: [],
    reopened24h: installed ? Date.now() - installed.installedAt >= 86400000 : false,
  }), [installed]);

  const recordAttempt = useCallback((choice: string, amount: number, time: string) => {
    if (!installed) return ['skip'];
    const next = sessionRef.current ?? beginSession();
    const answer: any = { choice };
    if (!['skip', 'unsure'].includes(choice)) { answer.amount = amount; answer.time = time; }
    next.attempts = [...next.attempts, answer];
    sessionRef.current = next;
    saveSession(next).then(() => setSessions(sessions.length ? [next, ...sessions.filter((item) => item.id !== next.id)] : [next])).catch(() => undefined);
    return score(installed.plan, choice, amount, time);
  }, [beginSession, installed, sessions]);

  const startSession = useCallback(() => { sessionRef.current = beginSession(); }, [beginSession]);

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
      await refreshLocal();
      sessionRef.current = null;
      navigate('home');
    } catch (error: any) {
      if (error?.code === 'DOCUMENT_PICKER_CANCELED') return;
      setMessage(error?.message ?? 'Plan import failed');
    }
  }, [navigate, refreshLocal]);

  const exportSummary = useCallback(async (item: Session) => {
    try {
      const path = `${RNFS.CachesDirectoryPath}/practice-${item.id}.json`;
      await RNFS.writeFile(path, JSON.stringify(item, null, 2), 'utf8');
      const result = await saveDocuments({ sourceUris: [`file://${path}`], fileName: `practice-${item.id}.json`, mimeType: 'application/json' });
      setMessage(result[0]?.error ? 'Could not save summary' : 'Summary saved for in-person return');
    } catch (error: any) { setMessage(error?.message ?? 'Could not save summary'); }
  }, []);

  const setBell = useCallback(async (value: boolean) => {
    setBellState(value); persist('dose.remind', String(value));
    const text = await scheduleReminder(installed, value);
    if (token) {
      try { await request('/api/reminders/preferences', token, 'POST', { enabled: value, lead_minutes: prefs.lead_minutes }); setPrefs({ ...prefs, enabled: value }); }
      catch (error: any) { setMessage(error?.message ?? 'Could not save reminder preference'); return; }
    }
    setMessage(text);
  }, [installed, prefs, token]);

  const stopQuestionRecording = useCallback(async () => {
    if (recordingTimer.current) clearTimeout(recordingTimer.current);
    recordingTimer.current = null;
    try {
      const path = await Recorder.stopRecorder();
      setRecording(false); if (path) setQuestionPath(path);
      setMessage('Question recording saved on this phone');
    } catch (error: any) { setRecording(false); setMessage(error?.message ?? 'Recording could not be saved'); }
  }, []);

  const toggleQuestionRecording = useCallback(async () => {
    if (recording) { await stopQuestionRecording(); return; }
    if (!questionConsent) { setMessage('Confirm recording consent first'); return; }
    try {
      if (Platform.OS === 'android') {
        const permission = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
        if (permission !== PermissionsAndroid.RESULTS.GRANTED) throw new Error('Microphone permission is required');
      }
      const path = `${RNFS.DocumentDirectoryPath}/question-new-${installed?.plan.revision ?? 0}.m4a`;
      await RNFS.unlink(path).catch(() => undefined);
      await Recorder.startRecorder(path);
      setQuestionPath(path); setRecording(true);
      recordingTimer.current = setTimeout(() => {
        Recorder.stopRecorder().then((saved) => { setQuestionPath(saved); setRecording(false); setMessage('Recording stopped after one minute'); }).catch(() => setRecording(false));
      }, 60000);
      setMessage('Recording question · finish within one minute');
    } catch (error: any) { setMessage(error?.message ?? 'Recording unavailable'); }
  }, [installed, questionConsent, recording, stopQuestionRecording]);

  const pruneQuestions = useCallback(async (days: number) => {
    const cutoff = Date.now() - days * 86400000;
    const entries = await RNFS.readDir(RNFS.DocumentDirectoryPath).catch(() => []);
    for (const entry of entries) if (entry.name.startsWith('question-new-') && entry.mtime && new Date(entry.mtime).getTime() < cutoff) await RNFS.unlink(entry.path).catch(() => undefined);
  }, []);

  useEffect(() => { void pruneQuestions(questionDays); }, [pruneQuestions, questionDays]);

  const toggleQuestionConsent = useCallback(async () => {
    const allowed = !questionConsent;
    setQuestionConsentState(allowed); persist('dose.questionConsent', String(allowed));
    if (!allowed && recording) await stopQuestionRecording();
  }, [questionConsent, recording, stopQuestionRecording]);

  const setQuestionDays = useCallback(async (days: number) => {
    setQuestionDaysState(days); persist('dose.questionDays', String(days));
    await pruneQuestions(days);
    if (questionPath && !(await RNFS.exists(questionPath))) setQuestionPath('');
  }, [pruneQuestions, questionPath]);

  const confirmDose = useCallback(async (dose: Dose, quantity: number) => {
    await request(`/api/doses/${dose.id}/confirm-taken`, token, 'POST', { quantity });
    const key = dose.medicine.canonical ?? dose.medicine.medicine_name_as_written ?? '';
    if (key && stock[key] !== undefined) {
      const next = { ...stock, [key]: Math.max(0, stock[key] - quantity) };
      setStock(next); persist('dose.stock', JSON.stringify(next));
    }
    await reload();
  }, [reload, stock, token]);

  const skipDose = useCallback(async (dose: Dose) => {
    await request(`/api/doses/${dose.id}/skip`, token, 'POST');
    await reload();
  }, [reload, token]);

  const saveContacts = useCallback((list: Contact[]) => { setContacts(list); persist('dose.contacts', JSON.stringify(list)); }, []);
  const saveStock = useCallback((next: Stock) => { setStock(next); persist('dose.stock', JSON.stringify(next)); }, []);
  const saveRegistered = useCallback((list: RegisteredPack[]) => { setRegistered(list); persist('dose.registered', JSON.stringify(list)); }, []);
  const addHelp = useCallback((reason: string) => {
    const next = [{ reason, at: Date.now() }, ...helpLog].slice(0, 30);
    setHelpLog(next); persist('dose.helpLog', JSON.stringify(next));
    setMessage('Saved. Your care team can see this request.');
  }, [helpLog]);
  const clearHelp = useCallback(() => { setHelpLog([]); persist('dose.helpLog', '[]'); }, []);

  const ctx: Ctx = {
    token, user, authBusy, signIn, signOut,
    lang, setLang: (value) => { setLangState(value); persist('dose.lang', value); },
    large, setLarge: (value) => { setLargeState(value); persist('dose.large', String(value)); },
    slow, setSlow: (value) => { setSlowState(value); persist('dose.slow', String(value)); },
    simple, setSimple: (value) => { setSimpleState(value); persist('dose.simple', String(value)); },
    bell, setBell,
    profileAge, setProfileAge: (value) => { setProfileAgeState(value); persist('dose.profileAge', value); },
    profilePhone, setProfilePhone: (value) => { setProfilePhoneState(value); persist('dose.profilePhone', value); },
    message, setMessage, route, params, go: navigate, back,
    reload, loading, savePrefs,
    plan, today, history, drafts, overviews, prefs,
    installed, revisionImage, cue, playFile, importPlan, sessions, exportSummary, startSession, recordAttempt,
    contacts, saveContacts, stock, saveStock, registered, saveRegistered, helpLog, addHelp, clearHelp,
    questionConsent, questionDays, questionPath, recording, toggleQuestionConsent, setQuestionDays, toggleQuestionRecording,
    confirmDose, skipDose,
  };

  setTextScale(large ? 1.22 : 1);
  const body = () => {
    switch (route) {
      case 'welcome': return <Welcome ctx={ctx} />;
      case 'start': return <GetStarted ctx={ctx} />;
      case 'language': return <LanguageScreen ctx={ctx} />;
      case 'access': return <AccessScreen ctx={ctx} />;
      case 'profile': return <ProfileScreen ctx={ctx} />;
      case 'home': return <HomeScreen ctx={ctx} />;
      case 'plan': return <PlanScreen ctx={ctx} />;
      case 'medicines': return <MedicinesScreen ctx={ctx} />;
      case 'medicine': return <MedicineScreen ctx={ctx} />;
      case 'current': return <CurrentScreen ctx={ctx} />;
      case 'stock': return <StockScreen ctx={ctx} />;
      case 'add-rx': return <AddRxScreen ctx={ctx} />;
      case 'capture': return <CaptureScreen ctx={ctx} />;
      case 'extract': return <ExtractScreen ctx={ctx} />;
      case 'review-rx': return <ReviewRxScreen ctx={ctx} />;
      case 'compare': return <CompareScreen ctx={ctx} />;
      case 'ready': return <ReadyScreen ctx={ctx} />;
      case 'register-pack': return <RegisterPackScreen ctx={ctx} />;
      case 'scan-all': return <ScanAllScreen ctx={ctx} />;
      case 'matched': return <MatchedScreen ctx={ctx} />;
      case 'take': return <TakeScreen ctx={ctx} />;
      case 'rehearsal': return <RehearsalScreen ctx={ctx} />;
      case 'confirm': return <ConfirmScreen ctx={ctx} />;
      case 'voice': return <VoiceScreen ctx={ctx} />;
      case 'history': return <HistoryScreen ctx={ctx} />;
      case 'completed': return <CompletedScreen ctx={ctx} />;
      case 'help': return <HelpScreen ctx={ctx} />;
      case 'settings': return <SettingsScreen ctx={ctx} />;
      case 'connect': return <ConnectScreen ctx={ctx} />;
      case 'family': return <FamilyScreen ctx={ctx} />;
      case 'patient': return <PatientScreen ctx={ctx} />;
      case 'timeline': return <TimelineScreen ctx={ctx} />;
      case 'alert': return <AlertScreen ctx={ctx} />;
      case 'assist': return <AssistScreen ctx={ctx} />;
      case 'contacts': return <ContactsScreen ctx={ctx} />;
      case 'reminders': return <RemindersScreen ctx={ctx} />;
      default: return <Welcome ctx={ctx} />;
    }
  };

  if (booting) {
    return <View style={{ flex: 1, backgroundColor: C.dark, alignItems: 'center', justifyContent: 'center' }}>
      <StatusBar barStyle="light-content" />
      <Text style={{ color: C.lime, letterSpacing: 3, fontWeight: '800', fontSize: 13 }}>DOSE REHEARSAL</Text>
    </View>;
  }

  const tabs: [string, string, string][] = [
    ['home', '⌂', t(lang, 'home')],
    ['plan', '▤', t(lang, 'plan')],
    ['scan-all', '◎', 'Scan'],
    ['help', '♡', 'Support'],
  ];

  return <View style={{ flex: 1, backgroundColor: C.paper }}>
    <StatusBar barStyle={route === 'capture' || route === 'voice' ? 'light-content' : 'dark-content'} />
    <View style={{ flex: 1 }} key={route + (params?.medicine?.id ?? params?.dose?.id ?? '')}>{body()}</View>
    {message ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Dismiss message" onPress={() => setMessage('')}
      style={{ backgroundColor: C.ink, paddingHorizontal: 16, paddingVertical: 10 }}>
      <Text style={{ color: '#fff', fontSize: 13, textAlign: 'center' }}>{message}</Text>
    </TouchableOpacity> : null}
    {token && ROOTS.has(route) ? <View style={{ flexDirection: 'row', backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 8, paddingHorizontal: 12 }}>
      {tabs.map(([id, icon, label]) => {
        const active = route === id;
        return (
          <TouchableOpacity key={id} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }}
            onPress={() => { setStack([]); setParams({}); setRoute(id); setMessage(''); }}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48, paddingVertical: 4 }}>
            <Text style={{ fontSize: 21, color: active ? C.ink : C.muted }}>{icon}</Text>
            <Text style={{ fontSize: 11, fontWeight: active ? '700' : '600', color: active ? C.ink : C.muted, marginTop: 2 }}>{label}</Text>
            <View style={{ width: 18, height: 3, borderRadius: 2, marginTop: 3, backgroundColor: active ? C.lime : 'transparent' }} />
          </TouchableOpacity>
        );
      })}
    </View> : null}
  </View>;
}
