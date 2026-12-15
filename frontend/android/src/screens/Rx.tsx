import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { keepLocalCopy, pick } from '@react-native-documents/picker';
import { C, serif } from '../theme';
import { Btn, Card, Empty, Field, Note, Pill, Row, Screen, Section, Text } from '../ui';
import { speak, verdictSpeech } from '../speak';
import { doseLabel, pretty, request, scanMessages, statusTone, strengthLabel, timeLabel, type Draft, type Dose, type Med, type ScanResult } from '../api';
import type { Ctx } from '../ctx';

type LocalFile = { uri: string; name: string; type: string };

async function pickLocal(): Promise<LocalFile | null> {
  try {
    const selected = await pick({ type: ['*/*'], allowVirtualFiles: false });
    const file = selected[0];
    if (!file) return null;
    const name = file.name ?? 'prescription.jpg';
    const local = await keepLocalCopy({ files: [{ uri: file.uri, fileName: name }], destination: 'cachesDirectory' });
    if (local[0].status === 'error') throw new Error(local[0].copyError ?? 'Could not read the selected file');
    const raw = local[0].localUri;
    const type = file.type ?? (/\.pdf$/i.test(name) ? 'application/pdf' : /\.png$/i.test(name) ? 'image/png' : 'image/jpeg');
    return { uri: raw.startsWith('file://') ? raw : 'file://' + raw, name, type };
  } catch (error: any) {
    if (error?.code === 'DOCUMENT_PICKER_CANCELED') return null;
    throw error;
  }
}

const SAMPLE = 'Fictional Arbor | 100 mg | tablet | 1 tablet | OD 20:00 PC';

async function uploadPrescription(ctx: Ctx, file: LocalFile) {
  const form = new FormData();
  form.append('synthetic', 'true');
  form.append('file', { uri: file.uri, name: file.name, type: file.type } as any);
  const created = await request<{ id: string }>('/api/prescriptions/upload', ctx.token, 'POST', form);
  await ctx.reload();
  ctx.go('extract', { id: created.id });
}

function draftTitle(draft: Draft) {
  if (!draft.draft) return 'Awaiting transcription';
  const meds = draft.draft.medications;
  return `${meds.length} medicine${meds.length === 1 ? '' : 's'}${meds[0]?.medicine_name_as_written ? ' · ' + meds[0].medicine_name_as_written : ''}`;
}

export function AddRxScreen({ ctx }: { ctx: Ctx }) {
  const [sample, setSample] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const upload = useCallback(async (file?: LocalFile | null, text?: string) => {
    setBusy(true); ctx.setMessage('');
    try {
      const form = new FormData();
      form.append('synthetic', 'true');
      if (file) form.append('file', { uri: file.uri, name: file.name, type: file.type } as any);
      else form.append('text', text ?? '');
      const created = await request<{ id: string }>('/api/prescriptions/upload', ctx.token, 'POST', form);
      await ctx.reload();
      ctx.go('extract', { id: created.id });
    } catch (error: any) { ctx.setMessage(error?.message ?? 'Upload failed'); }
    finally { setBusy(false); }
  }, [ctx]);
  const chooseFile = async () => {
    try { const file = await pickLocal(); if (file) await upload(file); }
    catch (error: any) { ctx.setMessage(error?.message ?? 'Could not open the file'); }
  };
  return (
    <Screen kicker="12 / 44 · PRESCRIPTION FLOW · ADD PRESCRIPTION" title="Add prescription" onBack={ctx.back} subtitle="Give a fictional prescription to your pharmacist for review.">
      <Card tone="gold">
        <View style={{ alignItems: 'center', paddingVertical: 10 }}>
          <View style={sx.paperBack} />
          <View style={sx.paperFront}>
            <Text style={sx.paperHead}>PRESCRIPTION</Text>
            {[70, 48, 62, 40].map((w, i) => <View key={i} style={[sx.paperLine, { width: `${w}%` }]} />)}
          </View>
        </View>
        <Text style={sx.rowTitle}>How would you like to add it?</Text>
        <Row>
          <Btn label="Upload a file" icon="▣" variant="primary" style={{ flex: 1 }} disabled={busy || !confirmed} onPress={() => { void chooseFile(); }} />
          <Btn label="Capture prescription" icon="◎" style={{ flex: 1 }} onPress={() => ctx.go('capture')} />
        </Row>
      </Card>
      <Card>
        <Text style={sx.kicker}>OR TYPE A FICTIONAL SAMPLE</Text>
        <TextInput accessibilityLabel="Paste fictional prescription text" value={sample} onChangeText={setSample} multiline placeholder="Name | strength | form | dose | instruction"
          placeholderTextColor="#8a968f" style={sx.area} />
        <Row>
          <Btn label="Fill a sample" style={{ flex: 1 }} onPress={() => setSample(SAMPLE)} />
          <Btn label="Upload text" variant="primary" style={{ flex: 1 }} disabled={busy || !confirmed || !sample.trim()} onPress={() => { void upload(null, sample.trim()); }} />
        </Row>
      </Card>
      <TouchableOpacity accessibilityRole="checkbox" accessibilityLabel="This prescription is fictional and contains no real patient information." accessibilityState={{ checked: confirmed }}
        onPress={() => setConfirmed(!confirmed)} style={sx.checkRow}>
        <View style={[sx.checkBox, confirmed && { backgroundColor: C.green, borderColor: C.green }]}>{confirmed ? <Text style={{ color: '#fff', fontSize: 13, fontWeight: '800' }}>✓</Text> : null}</View>
        <Text style={{ flex: 1, fontSize: 13, color: C.ink, lineHeight: 19 }}>This prescription is fictional and contains no real patient information.</Text>
      </TouchableOpacity>
      <Btn label="Import signed care plan instead" icon="▣" variant="ghost" onPress={() => { void ctx.importPlan(); }} />
      <Section title="Your prescriptions">
        {ctx.drafts.length === 0 ? <Empty icon="▤" title="No prescriptions yet" body="Add one above. It will appear here and in the pharmacist queue." /> :
          ctx.drafts.map((draft) => (
            <TouchableOpacity key={draft.id} accessibilityRole="button" accessibilityLabel={'Open prescription ' + draft.id.slice(0, 8)}
              onPress={() => ctx.go(draft.draft ? (draft.approved ? 'ready' : 'review-rx') : 'extract', { id: draft.id })}>
              <Card style={{ gap: 4 }}>
                <Row between><Text style={sx.rowTitle}>{new Date(draft.created_at * 1000).toLocaleDateString()}</Text>
                  <Pill text={draft.approved ? 'Plan ready' : draft.draft ? 'In review' : 'Awaiting text'} tone={draft.approved ? 'ok' : 'warn'} /></Row>
                <Text style={sx.tiny}>{draftTitle(draft)} · {draft.engine ?? 'not transcribed'} · {draft.source_type.toUpperCase()}</Text>
              </Card>
            </TouchableOpacity>
          ))}
      </Section>
    </Screen>
  );
}

export function CaptureScreen({ ctx }: { ctx: Ctx }) {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [ready, setReady] = useState(false);
  const [mountError, setMountError] = useState('');
  const asked = useRef(false);
  const granted = !!permission?.granted;

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain && !asked.current) {
      asked.current = true;
      void requestPermission();
    }
  }, [permission, requestPermission]);

  const send = async (file: LocalFile) => {
    setBusy(true); setProblem('');
    try { await uploadPrescription(ctx, file); }
    catch (error: any) { setProblem(error?.message ?? 'Upload failed'); }
    finally { setBusy(false); }
  };
  const shoot = async () => {
    if (!cameraRef.current || !ready) { setProblem('The camera is still starting. Wait a moment and try again.'); return; }
    try {
      setProblem('');
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.85 });
      if (!photo?.uri) { setProblem('The camera did not return a photo. Check that the emulator uses a host webcam and try again.'); return; }
      await send({ uri: photo.uri, name: 'prescription.jpg', type: 'image/jpeg' });
    } catch (error: any) { setProblem(error?.message ?? 'Could not take the photo'); }
  };
  const fromFiles = async () => {
    try { const file = await pickLocal(); if (file) await send(file); }
    catch (error: any) { setProblem(error?.message ?? 'Could not open the file'); }
  };
  const canShoot = granted && ready && !busy;
  const error = problem || mountError;

  return (
    <View style={{ flex: 1, backgroundColor: C.dark }}>
      <View style={cs.header}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Back" onPress={ctx.back} style={cs.back}>
          <Text style={cs.backTxt}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={cs.title}>Scan prescription</Text>
          <Text style={cs.sub}>Keep the full page inside the frame.</Text>
        </View>
      </View>

      <View style={cs.viewfinder}>
        {granted ? (
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing="back"
            onCameraReady={() => { setMountError(''); setReady(true); }}
            onMountError={(event: any) => { setReady(false); setMountError(event?.message ?? 'The camera could not start. Check the emulator camera source.'); }}
          />
        ) : (
          <View style={cs.permissionBox}>
            <View style={cs.paper}>
              <View style={cs.paperHeadRow}>
                <Text style={cs.paperHead}>PRESCRIPTION</Text>
                <Text style={cs.paperRx}>Rx</Text>
              </View>
              {[80, 100, 75, 86].map((w, i) => <View key={i} style={[cs.paperLine, { width: `${w}%` as unknown as number }]} />)}
              <View style={cs.paperFoot}>
                <View style={cs.paperDot} />
                <Text style={cs.paperFootTxt}>PAGE DETECTED</Text>
              </View>
            </View>
            <Text style={cs.permissionTxt}>The camera needs your permission to capture the prescription.</Text>
            <Btn label="Allow camera" variant="primary" onPress={() => { void requestPermission(); }} />
          </View>
        )}
        <View pointerEvents="none" style={[cs.corner, { top: 16, left: 16, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 12 }]} />
        <View pointerEvents="none" style={[cs.corner, { top: 16, right: 16, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 12 }]} />
        <View pointerEvents="none" style={[cs.corner, { bottom: 16, left: 16, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 12 }]} />
        <View pointerEvents="none" style={[cs.corner, { bottom: 16, right: 16, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 12 }]} />
        {granted && ready && !busy ? <View pointerEvents="none" style={cs.scanLine} /> : null}
        {granted && !ready && !mountError ? <View pointerEvents="none" style={cs.overlay}><Text style={cs.overlayTxt}>Starting camera…</Text></View> : null}
        {busy ? <View pointerEvents="none" style={cs.overlay}><Text style={cs.overlayTxt}>Uploading the photo…</Text></View> : null}
      </View>

      {error ? <Text style={cs.problem}>{error}</Text> : null}
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Capture prescription" disabled={!canShoot} onPress={() => { void shoot(); }} style={[cs.capture, !canShoot && { opacity: 0.5 }]}>
        <Text style={cs.captureIcon}>◉</Text>
        <Text style={cs.captureTxt}>{busy ? 'Uploading…' : 'Capture prescription'}</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Choose a photo from files" disabled={busy} onPress={() => { void fromFiles(); }} style={cs.secondary}>
        <Text style={cs.secondaryTxt}>Choose a photo from files</Text>
      </TouchableOpacity>
      <Text style={cs.hint}>One clear photo per prescription. The photo goes only to your clinic server.</Text>
    </View>
  );
}

const cs = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 16 },
  back: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' },
  backTxt: { color: C.white, fontSize: 30, fontWeight: '600', marginTop: -4 },
  title: { color: C.white, fontSize: 20, fontWeight: '700', lineHeight: 26 },
  sub: { color: '#C7D3CC', fontSize: 14, lineHeight: 20, marginTop: 2 },
  viewfinder: { flex: 1, minHeight: 300, marginHorizontal: 20, marginTop: 16, marginBottom: 12, borderRadius: 24, backgroundColor: '#1F2722', borderWidth: 2, borderColor: 'rgba(255,255,255,0.20)', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  permissionBox: { alignItems: 'center', gap: 14, padding: 22 },
  paper: { width: 220, backgroundColor: C.white, borderRadius: 16, padding: 16, gap: 8 },
  paperHeadRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: C.line, paddingBottom: 8, marginBottom: 4 },
  paperHead: { color: C.ink, fontSize: 11, fontWeight: '700', letterSpacing: 0.6 },
  paperRx: { color: C.muted, fontSize: 11, fontWeight: '600' },
  paperLine: { height: 7, borderRadius: 4, backgroundColor: C.surfaceHigh },
  paperFoot: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8, marginTop: 4 },
  paperDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.lime },
  paperFootTxt: { color: C.onGreenSoft, fontSize: 11, fontWeight: '600', letterSpacing: 0.4 },
  permissionTxt: { color: '#D6DFD9', textAlign: 'center', fontSize: 14, lineHeight: 20, paddingHorizontal: 8 },
  corner: { position: 'absolute', width: 32, height: 32, borderColor: C.white },
  scanLine: { position: 'absolute', width: '70%', height: 2, backgroundColor: C.lime, borderRadius: 2, top: '50%' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(32,41,35,0.55)', alignItems: 'center', justifyContent: 'center' },
  overlayTxt: { color: C.white, fontSize: 14, fontWeight: '600' },
  problem: { color: '#FFB3BF', textAlign: 'center', fontSize: 13, paddingHorizontal: 24, marginBottom: 8 },
  capture: { marginHorizontal: 20, minHeight: 52, borderRadius: 14, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: 20 },
  captureIcon: { fontSize: 18, color: C.ink },
  captureTxt: { fontSize: 15, fontWeight: '700', color: C.ink },
  secondary: { marginHorizontal: 20, marginTop: 8, minHeight: 46, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  secondaryTxt: { color: C.white, fontSize: 14, fontWeight: '600' },
  hint: { color: '#AEBDB5', textAlign: 'center', fontSize: 12, lineHeight: 17, paddingHorizontal: 24, marginTop: 8, marginBottom: 14 },
});

function stages(done: boolean, error: string) {
  return [
    { label: 'Uploaded to your clinic', state: error ? 'fail' : 'done' },
    { label: 'Reading the paper text', state: error ? 'fail' : done ? 'done' : 'run' },
    { label: 'Structured medicine rows', state: error ? 'fail' : done ? 'done' : 'wait' },
  ] as { label: string; state: string }[];
}

export function ExtractScreen({ ctx }: { ctx: Ctx }) {
  const id: string = ctx.params?.id ?? '';
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const run = useCallback(async () => {
    setBusy(true); setError('');
    try {
      const result = await request<Draft>(`/api/prescriptions/${id}/extract`, ctx.token, 'POST');
      setDraft(result);
      await ctx.reload();
    } catch (e: any) { setError(e?.message ?? 'Transcription failed'); }
    finally { setBusy(false); }
  }, [ctx, id]);
  useEffect(() => { if (id) void run(); else setBusy(false); }, [id, run]);
  const list = stages(!!draft?.draft, error);
  const meds = draft?.draft?.medications ?? [];
  return (
    <Screen kicker="14 / 44 · PRESCRIPTION FLOW · AI EXTRACTION" title="Reading your prescription" onBack={ctx.back} subtitle="Each stage is real work on the clinic server. You can check the result next.">
      <Card>
        <Text style={sx.kicker}>EXTRACTION PIPELINE</Text>
        {list.map((item, index) => (
          <View key={item.label} style={sx.stageRow}>
            <View style={[sx.stageDot, item.state === 'done' && { backgroundColor: C.green }, item.state === 'run' && { backgroundColor: C.gold }, item.state === 'fail' && { backgroundColor: C.rose }]}>
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>{item.state === 'done' ? '✓' : item.state === 'fail' ? '!' : index + 1}</Text>
            </View>
            <Text style={{ flex: 1, color: C.ink, fontSize: 14 }}>{item.label}</Text>
            <Pill text={item.state === 'done' ? 'Done' : item.state === 'run' ? 'Working' : item.state === 'fail' ? 'Problem' : 'Next'} tone={item.state === 'done' ? 'ok' : item.state === 'fail' ? 'bad' : 'warn'} />
          </View>
        ))}
        {error ? <Text style={{ color: C.rose, fontSize: 13 }}>{error}</Text> : null}
        {busy && !error ? <Text style={sx.tiny}>Using {draft?.draft ? 'saved result' : 'local reading or approved AI service'}…</Text> : null}
      </Card>
      {draft?.draft ? (
        <>
          <Card tone="green">
            <Text style={sx.kicker}>EXTRACTED ROWS · {draft.engine ?? 'local'}</Text>
            {meds.length === 0 ? <Text style={sx.body}>The paper was not readable. Your pharmacist will check the original document.</Text> :
              meds.map((med, index) => (
                <View key={index} style={sx.extractRow}>
                  <Text style={sx.extractNum}>{index + 1}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={sx.rowTitle}>{med.medicine_name_as_written ?? 'Unclear name'}</Text>
                    <Text style={sx.tiny}>{strengthLabel(med) || 'strength unclear'} · {med.dosage_form ?? 'form unclear'} · {doseLabel(med) || 'dose unclear'} · {Math.round((med.confidence ?? 0) * 100)}% confidence</Text>
                  </View>
                  <Pill text={med.needs_review ? 'Check' : 'Clear'} tone={med.needs_review ? 'warn' : 'ok'} />
                </View>
              ))}
            {draft.provider_message ? <Note text={draft.provider_message} /> : null}
          </Card>
          <Card tone="gold">
            <Text style={sx.rowTitle}>A pharmacist checks every row</Text>
            <Text style={sx.body}>Extraction is only a first draft. Your pharmacist compares it with the original paper and confirms the times, amount and food rule before the plan is ready.</Text>
          </Card>
          <Btn label="Review medicines" variant="primary" icon="→" onPress={() => ctx.go('review-rx', { id })} />
          <Row>
            <Btn label="Compare with my plan" style={{ flex: 1 }} onPress={() => ctx.go('compare', { id })} />
            <Btn label="Plan status" style={{ flex: 1 }} onPress={() => ctx.go('ready', { id })} />
          </Row>
        </>
      ) : (!busy ? <Empty icon="▤" title={error ? 'Transcription did not finish' : 'Nothing to read yet'} body="Try again, or choose another prescription." /> : null)}
      {error ? <Btn label="Try again" icon="↻" onPress={() => { void run(); }} /> : null}
    </Screen>
  );
}

function useDraft(ctx: Ctx, id: string) {
  const [draft, setDraft] = useState<Draft | null>(ctx.drafts.find((item) => item.id === id) ?? null);
  useEffect(() => {
    const local = ctx.drafts.find((item) => item.id === id);
    if (local) setDraft(local);
    if (id) request<Draft>(`/api/prescriptions/${id}/draft`, ctx.token).then(setDraft).catch(() => undefined);
  }, [ctx.drafts, ctx.token, id]);
  return draft;
}

export function ReviewRxScreen({ ctx }: { ctx: Ctx }) {
  const id: string = ctx.params?.id ?? '';
  const draft = useDraft(ctx, id);
  const [checked, setChecked] = useState(false);
  const meds = draft?.draft?.medications ?? [];
  return (
    <Screen kicker="15 / 44 · PRESCRIPTION FLOW · REVIEW MEDICINES" title="Check the medicines" onBack={ctx.back} subtitle="Read each numbered entry. Your pharmacist makes the final decision.">
      {!draft ? <><Empty icon="▤" title="No prescription selected" /><Btn label="Back to add prescription" onPress={() => ctx.go('add-rx')} /></> : (
        <>
          {meds.length === 0 ? <Empty icon="◐" title="No readable medicine rows" body="The pharmacist will read the original paper directly." /> :
            meds.map((med: Med, index: number) => (
              <Card key={index}>
                <Text style={sx.tiny}>Extraction confidence: {Math.round((med.confidence ?? 0) * 100)}%</Text>
                <Row between>
                  <Row><View style={sx.extractNum}><Text style={{ color: C.green, fontWeight: '800' }}>{index + 1}</Text></View>
                    <Text style={sx.rowTitle}>{med.medicine_name_as_written ?? 'Unclear name'}</Text></Row>
                  <Pill text={med.needs_review ? 'Check by pharmacist' : 'Clear'} tone={med.needs_review ? 'warn' : 'ok'} />
                </Row>
                <View style={sx.metaRow}><Text style={sx.metaKey}>Strength</Text><Text style={sx.metaVal}>{strengthLabel(med) || 'Not clear'}</Text></View>
                <View style={sx.metaRow}><Text style={sx.metaKey}>Form</Text><Text style={sx.metaVal}>{med.dosage_form ?? 'Not clear'}</Text></View>
                <View style={sx.metaRow}><Text style={sx.metaKey}>Amount</Text><Text style={sx.metaVal}>{doseLabel(med) || 'Not clear'}</Text></View>
                <View style={sx.metaRow}><Text style={sx.metaKey}>When</Text><Text style={sx.metaVal}>{pretty(med.frequency_type)}{(med.clock_times ?? []).length ? ' · ' + med.clock_times.join(', ') : ''}</Text></View>
                <View style={sx.metaRow}><Text style={sx.metaKey}>Food</Text><Text style={sx.metaVal}>{pretty(med.meal_relation)}</Text></View>
                {med.instructions_raw ? <Text style={sx.body}>{med.instructions_raw}</Text> : null}
                {med.uncertain_fields.length > 0 ? <Note text={'Needs a pharmacist check: ' + med.uncertain_fields.map(pretty).join(', ')} /> : null}
              </Card>
            ))}
          <TouchableOpacity accessibilityRole="checkbox" accessibilityLabel="I checked these medicine rows" accessibilityState={{ checked }} onPress={() => setChecked(!checked)} style={sx.checkRow}>
            <View style={[sx.checkBox, checked && { backgroundColor: C.green, borderColor: C.green }]}>{checked ? <Text style={{ color: '#fff', fontSize: 13, fontWeight: '800' }}>✓</Text> : null}</View>
            <Text style={{ flex: 1, fontSize: 13, color: C.ink }}>I checked these rows. I understand my pharmacist still approves the plan.</Text>
          </TouchableOpacity>
          <Btn label="Compare with my current plan" variant="primary" disabled={!checked} onPress={() => ctx.go('compare', { id })} />
          <Btn label="See plan status" onPress={() => ctx.go('ready', { id })} />
        </>
      )}
    </Screen>
  );
}

function medKeyOf(med: Med) {
  return (med.canonical ?? med.medicine_name_as_written ?? '').toLowerCase().trim();
}
function medShape(med: Med) {
  return [strengthLabel(med), med.dosage_form, doseLabel(med), med.frequency_type, (med.schedule ?? []).map((rule) => rule.time).join(','), med.clock_times.join(','), med.meal_relation].join('|').toLowerCase();
}

export function CompareScreen({ ctx }: { ctx: Ctx }) {
  const id: string = ctx.params?.id ?? '';
  const draft = useDraft(ctx, id);
  const previous = ctx.plan?.medications ?? [];
  const next = draft?.draft?.medications ?? [];
  const rows: { name: string; status: 'added' | 'changed' | 'stopped'; detail: string }[] = [];
  const prevMap = new Map(previous.map((med) => [medKeyOf(med), med]));
  const nextMap = new Map(next.map((med) => [medKeyOf(med), med]));
  nextMap.forEach((med, key) => {
    const old = prevMap.get(key);
    if (!old) rows.push({ name: med.medicine_name_as_written ?? 'Medicine', status: 'added', detail: `${strengthLabel(med)} · ${doseLabel(med)} · ${pretty(med.frequency_type)}` });
    else if (medShape(old) !== medShape(med)) rows.push({ name: med.medicine_name_as_written ?? 'Medicine', status: 'changed', detail: `${strengthLabel(old)} ${doseLabel(old)} → ${strengthLabel(med)} ${doseLabel(med)} · ${pretty(med.frequency_type)}` });
  });
  prevMap.forEach((med, key) => {
    if (!nextMap.has(key)) rows.push({ name: med.medicine_name_as_written ?? 'Medicine', status: 'stopped', detail: `${strengthLabel(med)} · ${doseLabel(med)}` });
  });
  const tone = { added: 'ok', changed: 'warn', stopped: 'bad' } as const;
  return (
    <Screen kicker="16 / 44 · PRESCRIPTION FLOW · COMPARE PLAN UPDATE" title="Compare plan update" onBack={ctx.back} subtitle="Previous plan beside the new prescription, medicine by medicine.">
      <Card>
        <Text style={sx.kicker}>COUNT BRIDGE</Text>
        <Row between>
          <View style={{ alignItems: 'center', flex: 1 }}><Text style={sx.bigCount}>{previous.length}</Text><Text style={sx.tiny}>previous plan</Text></View>
          <Text style={{ fontSize: 24, color: C.muted }}>→</Text>
          <View style={{ alignItems: 'center', flex: 1 }}><Text style={sx.bigCount}>{next.length}</Text><Text style={sx.tiny}>new prescription</Text></View>
        </Row>
        <Note text={ctx.plan ? `Current plan version ${ctx.plan.version}. A new approved plan replaces it and closes the old one.` : 'No current plan yet. This will be your first plan.'} />
      </Card>
      {!draft ? <><Empty icon="▤" title="No prescription selected" /><Btn label="Add prescription" onPress={() => ctx.go('add-rx')} /></> : (
        <>
          {rows.length === 0 ? <Empty icon="✓" title="No medicine changes found" body="The new prescription lists the same medicines and rules as your plan." /> :
            rows.map((row, index) => (
              <Card key={index}>
                <Row between><Text style={sx.rowTitle}>{row.name}</Text><Pill text={row.status.charAt(0).toUpperCase() + row.status.slice(1)} tone={tone[row.status]} /></Row>
                <Text style={sx.tiny}>{row.detail}</Text>
              </Card>
            ))}
          <Card tone="gold">
            <Text style={sx.rowTitle}>History note</Text>
            <Text style={sx.body}>Changes take effect only after your pharmacist approves the new plan. Until then, follow your current plan. Your dose history stays with its plan version.</Text>
          </Card>
          <Btn label="See plan status" variant="primary" icon="→" onPress={() => ctx.go('ready', { id })} />
          <Btn label="Back to review" variant="ghost" onPress={() => ctx.go('review-rx', { id })} />
        </>
      )}
    </Screen>
  );
}

export function ReadyScreen({ ctx }: { ctx: Ctx }) {
  const id: string = ctx.params?.id ?? '';
  const draft = ctx.drafts.find((item) => item.id === id);
  const plan = ctx.plan;
  const approved = draft?.approved ?? false;
  const spanDays = plan ? (() => {
    const dates = plan.medications.flatMap((med) => [med.start_date, med.end_date]).filter(Boolean) as string[];
    if (!dates.length) return null;
    const sorted = dates.slice().sort();
    const a = new Date(sorted[0] + 'T12:00:00').getTime();
    const b = new Date(sorted[sorted.length - 1] + 'T12:00:00').getTime();
    return Math.max(1, Math.round((b - a) / 86400000) + 1);
  })() : null;
  return (
    <Screen kicker="17 / 44 · PRESCRIPTION FLOW · PLAN READY" title="Plan ready" onBack={ctx.back} subtitle="A verified plan is your single source for pack, amount, time and food.">
      {!plan ? (
        <Card tone="gold">
          <Text style={sx.kicker}>WAITING FOR PHARMACIST REVIEW</Text>
          <Text style={[sx.bigName, { marginTop: 4 }]}>Your plan is in the queue</Text>
          <Text style={sx.body}>A pharmacist will check your prescription against the original paper. When it is approved, your plan appears here and on your Home screen.</Text>
          <Btn label="Refresh status" icon="↻" variant="primary" onPress={() => { void ctx.reload().then(() => ctx.setMessage('Status refreshed')); }} />
          <Btn label="Back to prescriptions" variant="ghost" onPress={() => ctx.go('add-rx')} />
        </Card>
      ) : (
        <>
          <Card tone="green">
            <Row between>
              <View style={{ flex: 1 }}>
                <Text style={sx.kicker}>VERIFIED PLAN EMBLEM</Text>
                <Text style={[sx.bigName, { marginTop: 4 }]}>Plan version {plan.version}</Text>
                <Text style={sx.body}>{plan.medications.length} medicine{plan.medications.length === 1 ? '' : 's'}{spanDays ? ` · ${spanDays}-day span` : ' · open-ended'} · {plan.timezone}</Text>
                <Text style={sx.tiny}>Approved {new Date(plan.approved_at * 1000).toLocaleString()}</Text>
              </View>
              <View style={sx.emblem}><Text style={{ color: '#fff', fontSize: 30, fontWeight: '800' }}>✓</Text></View>
            </Row>
            {approved ? <Pill text="Pharmacist approved" tone="ok" /> : null}
          </Card>
          <Card>
            <Text style={sx.kicker}>MEDICINES IN THIS PLAN</Text>
            {plan.medications.map((med, index) => (
              <View key={med.id ?? index} style={sx.extractRow}>
                <Text style={sx.extractNum}>{index + 1}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={sx.rowTitle}>{med.medicine_name_as_written}</Text>
                  <Text style={sx.tiny}>{strengthLabel(med)} · {doseLabel(med)} · {(med.schedule ?? []).map((rule) => `${rule.time} ${pretty(rule.slot)}`).join(', ') || pretty(med.frequency_type)} · {pretty(med.meal_relation)}</Text>
                </View>
              </View>
            ))}
            <Note text="Next dose and live confirmation are shown on Home and Daily plan." />
          </Card>
          <Btn label="Go to home" icon="→" variant="primary" onPress={() => ctx.go('home')} />
          <Row>
            <Btn label="Daily plan" style={{ flex: 1 }} onPress={() => ctx.go('plan')} />
            <Btn label="Rehearse dose" style={{ flex: 1 }} onPress={() => ctx.go('rehearsal')} />
          </Row>
        </>
      )}
    </Screen>
  );
}

export function RegisterPackScreen({ ctx }: { ctx: Ctx }) {
  const meds = ctx.plan?.medications ?? [];
  const [medicine, setMedicine] = useState(meds[0]?.medicine_name_as_written ?? '');
  const [code, setCode] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const attach = async () => {
    try { const file = await pickLocal(); if (file) setPhoto(file.uri); }
    catch (error: any) { ctx.setMessage(error?.message ?? 'Could not open the photo'); }
  };
  const save = () => {
    if (!medicine.trim()) { ctx.setMessage('Choose or type a medicine name'); return; }
    const item = { id: `${Date.now()}`, medicine: medicine.trim(), code: code.trim(), photo, at: Date.now() };
    ctx.saveRegistered([item, ...ctx.registered].slice(0, 20));
    ctx.setMessage('Package registered on this phone');
    setCode(''); setPhoto(null);
    ctx.go('scan-all');
  };
  return (
    <Screen kicker="18 / 44 · MEDICINE SCANNER · REGISTER PACKAGE" title="Register package" onBack={ctx.back} subtitle="Save the package photo and printed code before you scan it in the dose window.">
      <Card tone="gold">
        <View style={sx.carton}>
          <Text style={sx.cartonBrand}>{medicine || 'MEDICINE'}</Text>
          {photo ? <Image source={{ uri: photo }} style={sx.cartonPhoto} resizeMode="cover" /> : <Text style={sx.cartonNote}>Carton photo appears here</Text>}
        </View>
        <Text style={sx.tiny}>A clear photo helps you compare the pack at home. Demo image is illustrative.</Text>
      </Card>
      <Card>
        {meds.length > 0 ? <Text style={sx.label}>CHOOSE YOUR MEDICINE</Text> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {meds.map((med) => {
            const name = med.medicine_name_as_written ?? '';
            const active = medicine === name;
            return <TouchableOpacity key={name} accessibilityRole="button" accessibilityLabel={name} onPress={() => setMedicine(name)}
              style={[sx.chip, active && { backgroundColor: C.ink, borderColor: C.ink }]}><Text style={[sx.chipTxt, active && { color: '#fff' }]}>{name}</Text></TouchableOpacity>;
          })}
        </View>
        <Field label="Medicine name" value={medicine} onChangeText={setMedicine} placeholder="Name on the package" />
        <Field label="Barcode or QR identifier" value={code} onChangeText={setCode} placeholder="Type the printed code on the carton" />
        <Btn label={photo ? 'Change photo' : 'Attach package photo'} icon="▣" onPress={() => { void attach(); }} />
        {photo ? <Btn label="Remove photo" variant="ghost" onPress={() => setPhoto(null)} /> : null}
        <Btn label="Save package" variant="primary" onPress={save} />
      </Card>
      {ctx.registered.length > 0 ? <Section title="Registered packages on this phone">
        {ctx.registered.slice(0, 5).map((item) => <Card key={item.id} style={{ gap: 3 }}>
          <Row between><Text style={sx.rowTitle}>{item.medicine}</Text>{item.photo ? <Image source={{ uri: item.photo }} style={{ width: 42, height: 30, borderRadius: 6 }} /> : null}</Row>
          <Text style={sx.tiny}>{item.code || 'No code'} · {new Date(item.at).toLocaleDateString()}</Text>
        </Card>)}
      </Section> : null}
      <Note text="Registrations stay on this phone. The package check uses the reviewed plan on the clinic server." />
    </Screen>
  );
}

function packTag(dose: Dose): [string, 'ok' | 'warn' | 'bad' | 'plain'] {
  if (dose.status === 'taken' || dose.status === 'partial' || dose.status === 'skipped') return ['DONE', 'plain'];
  if (dose.status === 'needs_review' || dose.status === 'mismatch') return ['CHECK', 'bad'];
  if (dose.can_scan) return ['NOW', 'ok'];
  return ['NOT NOW', 'warn'];
}

export function ScanAllScreen({ ctx }: { ctx: Ctx }) {
  const doses = ctx.today?.doses ?? [];
  const zone = ctx.plan?.timezone;
  return (
    <Screen kicker="19 / 44 · MEDICINE SCANNER · SCAN ALL MEDICINES" title="Scan all medicines" onBack={ctx.back} subtitle="NOW means the scan window is open. CHECK needs your pharmacist before anything else.">
      {!ctx.plan ? <Card><Text style={sx.rowTitle}>No reviewed plan yet</Text><Note text="Add a prescription and wait for pharmacist approval before scanning a package." /><Btn label="Add prescription" variant="primary" onPress={() => ctx.go('add-rx')} /></Card> : (
        <>
          <Card>
            <Text style={sx.kicker}>TODAY'S SESSIONS · ONE PACKAGE AT A TIME</Text>
            {doses.length === 0 ? <Text style={sx.body}>No scheduled doses today.</Text> : Object.entries(doses.reduce<Record<string, Dose[]>>((acc, dose) => { (acc[dose.slot] = acc[dose.slot] ?? []).push(dose); return acc; }, {})).map(([slot, items]) => {
              const verified = items.filter((dose) => ['matched', 'taken', 'partial'].includes(dose.status) || dose.scan?.overall_verdict === 'green').length;
              return (
                <View key={slot}>
                  <Row between style={{ marginTop: 8 }}>
                    <Text style={sx.kicker}>{pretty(slot).toUpperCase()}</Text>
                    <Pill text={verified === items.length ? 'Session fully verified' : `${verified} of ${items.length} verified`} tone={verified === items.length ? 'ok' : 'warn'} />
                  </Row>
                  {items.map((dose) => {
                    const [tag, tone] = packTag(dose);
                    return (
                      <TouchableOpacity key={dose.id} accessibilityRole="button" accessibilityLabel={`${dose.medicine.medicine_name_as_written} ${tag}`} onPress={() => ctx.go('matched', { doseId: dose.id })}
                        style={sx.listRow}>
                        <View style={{ width: 54 }}><Text style={sx.time}>{timeLabel(dose.due, zone)}</Text><Text style={sx.tiny}>{pretty(dose.slot)}</Text></View>
                        <View style={{ flex: 1 }}><Text style={sx.rowTitle}>{dose.medicine.medicine_name_as_written}</Text><Text style={sx.tiny}>{strengthLabel(dose.medicine)} · {doseLabel(dose.medicine)}</Text></View>
                        <Pill text={tag} tone={tone} />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })}
          </Card>
          <Card tone="gold">
            <Text style={sx.rowTitle}>Why three labels?</Text>
            <Text style={sx.body}>NOW: the dose window is open and you can scan. NOT NOW: the scan opens 30 minutes before the dose time. CHECK: the last scan did not match or needs a pharmacist look.</Text>
          </Card>
          <Btn label="Scan package for next dose" icon="◎" variant="primary" onPress={() => { const next = doses.find((dose) => packTag(dose)[0] === 'NOW' || packTag(dose)[0] === 'NOT NOW'); if (next) ctx.go('matched', { doseId: next.id }); else ctx.setMessage('No open dose to scan today'); }} />
          <Row>
            <Btn label="Register package" style={{ flex: 1 }} onPress={() => ctx.go('register-pack')} />
            <Btn label="Refresh" style={{ flex: 1 }} onPress={() => { void ctx.reload(); }} />
          </Row>
        </>
      )}
      <Note text="Color, shape (● ✓, ▲ ✕, ■ ?) and text always appear together. Each medicine in a session is scanned on its own." />
    </Screen>
  );
}

export function MatchedScreen({ ctx }: { ctx: Ctx }) {
  const doseId: string = ctx.params?.doseId ?? ctx.params?.dose?.id ?? '';
  const dose = (ctx.today?.doses ?? []).find((item) => item.id === doseId) ?? (ctx.params?.dose as Dose | undefined);
  const [result, setResult] = useState<ScanResult | null>(dose?.scan ?? null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(String(dose?.medicine.dose_quantity ?? 1));
  const [allowAi, setAllowAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  useEffect(() => { setResult(dose?.scan ?? null); setQuantity(String(dose?.medicine.dose_quantity ?? 1)); }, [dose?.id]);

  if (!dose) return <Screen kicker="20 / 44 · MEDICINE SCANNER · PACKAGE MATCHED" title="Scan a package" onBack={ctx.back}><Empty icon="◎" title="No dose selected" /><Btn label="Choose a medicine to scan" variant="primary" onPress={() => ctx.go('scan-all')} /></Screen>;
  const zone = ctx.plan?.timezone;
  const med = dose.medicine;

  const submitScan = async (file: LocalFile) => {
    try {
      setBusy(true); setProblem(''); ctx.setMessage('');
      setPhoto(file.uri); setCameraOn(false);
      const form = new FormData();
      form.append('occurrence_id', dose.id);
      form.append('synthetic', String(allowAi));
      form.append('file', { uri: file.uri, name: file.name, type: file.type } as any);
      const read = await request<ScanResult & { engine?: string; provider_message?: string }>('/api/medicine-scans', ctx.token, 'POST', form);
      setResult(read);
      if (read.overall_verdict) speak(verdictSpeech(read.overall_verdict, ctx.lang), ctx.lang);
      await ctx.reload();
    } catch (error: any) { setProblem(error?.message ?? 'Scan failed'); }
    finally { setBusy(false); }
  };
  const chooseScanPhoto = async () => {
    try { const file = await pickLocal(); if (file) await submitScan(file); }
    catch (error: any) { setProblem(error?.message ?? 'Could not open the photo'); }
  };
  const shootScan = async () => {
    try {
      const shot = await cameraRef.current?.takePictureAsync({ quality: 0.8 });
      if (!shot?.uri) { setProblem('The camera did not return a photo. Try again.'); return; }
      await submitScan({ uri: shot.uri, name: 'package.jpg', type: 'image/jpeg' });
    } catch (error: any) { setProblem(error?.message ?? 'Could not take the photo'); }
  };
  const openCamera = async () => {
    if (!permission?.granted) {
      const next = await requestPermission();
      if (!next.granted) { setProblem('Camera permission is needed. Choose a photo from files instead.'); return; }
    }
    setCameraOn(true);
  };
  const confirm = async () => {
    const amount = Number(quantity);
    if (!Number.isFinite(amount) || amount <= 0) { setProblem('Enter the amount you took.'); return; }
    try {
      setBusy(true); setProblem('');
      await ctx.confirmDose(dose, amount);
      ctx.go('confirm', { title: 'Dose confirmed', detail: `${med.medicine_name_as_written} · ${amount} ${med.dose_unit ?? ''} · ${timeLabel(Date.now() / 1000, zone)}` });
    } catch (error: any) { setProblem(error?.message ?? 'Could not record this dose'); }
    finally { setBusy(false); }
  };
  const skip = async () => {
    try {
      setBusy(true); setProblem('');
      await ctx.skipDose(dose);
      ctx.go('confirm', { title: 'Dose skipped', detail: `${med.medicine_name_as_written} · recorded as skipped · ${timeLabel(Date.now() / 1000, zone)}` });
    } catch (error: any) { setProblem(error?.message ?? 'Could not skip this dose'); }
    finally { setBusy(false); }
  };
  const askCaregiver = async () => {
    try {
      setBusy(true); setProblem('');
      if (dose.scan) await request(`/api/doses/${dose.id}/report-scan`, ctx.token, 'POST');
      ctx.addHelp('scan_check');
      ctx.setMessage('Your pharmacist and caregiver can see this check request.');
    } catch (error: any) { setProblem(error?.message ?? 'Could not send the request'); }
    finally { setBusy(false); }
  };
  const verdict = result ? (result.overall_verdict === 'green' ? { title: 'Package matched', tone: C.green, bg: C.greenSoft, label: 'MATCH' } : result.overall_verdict === 'red' ? { title: 'This pack is not for you', tone: C.rose, bg: C.roseSoft, label: 'MISMATCH' } : { title: 'Needs a check', tone: C.amber, bg: C.amberSoft, label: 'CHECK' }) : null;

  return (
    <Screen kicker="20 / 44 · MEDICINE SCANNER · PACKAGE MATCHED" title="Package check" onBack={ctx.back} subtitle={`${med.medicine_name_as_written} · ${doseLabel(med)} · ${timeLabel(dose.due, zone)}`}>
      <Card>
        <Row between><Text style={sx.rowTitle}>{med.medicine_name_as_written}</Text><Pill text={pretty(dose.status)} tone={statusTone(dose.status)} /></Row>
        <Text style={sx.tiny}>{strengthLabel(med)} · {med.dosage_form} · {pretty(dose.slot)} · plan v{dose.plan_version}</Text>
        {photo ? <Image source={{ uri: photo }} style={{ width: '100%', height: 150, borderRadius: 14, marginTop: 6 }} resizeMode="cover" /> : null}
        <TouchableOpacity accessibilityRole="checkbox" accessibilityLabel="Allow AI reading for this fictional photo" accessibilityState={{ checked: allowAi }} onPress={() => setAllowAi(!allowAi)} style={sx.checkRow}>
          <View style={[sx.checkBox, allowAi && { backgroundColor: C.green, borderColor: C.green }]}>{allowAi ? <Text style={{ color: '#fff', fontSize: 13, fontWeight: '800' }}>✓</Text> : null}</View>
          <Text style={{ flex: 1, fontSize: 12, color: C.muted }}>Allow the approved AI reader for this fictional photo (no real patient data).</Text>
        </TouchableOpacity>
        {cameraOn ? <View style={sx.scanBox}>
          <CameraView ref={cameraRef} style={sx.scanCam} facing="back" />
          <Row>
            <Btn label={busy ? 'Checking…' : 'Capture package'} icon="◎" variant="primary" style={{ flex: 1 }} disabled={busy} onPress={() => { void shootScan(); }} />
            <Btn label="Close camera" style={{ flex: 1 }} onPress={() => setCameraOn(false)} />
          </Row>
          <Text style={sx.tiny}>Hold one package inside the frame. Keep the printed name and strength clear.</Text>
        </View> : null}
        <Row>
          <Btn label={busy ? 'Checking…' : result ? 'Scan again' : 'Open camera'} icon="◎" variant="primary" style={{ flex: 1 }} disabled={busy || dose.status === 'taken'} onPress={() => { void openCamera(); }} />
          <Btn label="Choose photo" style={{ flex: 1 }} disabled={busy || dose.status === 'taken'} onPress={() => { void chooseScanPhoto(); }} />
        </Row>
        {!dose.can_scan && ['pending', 'matched', 'needs_review', 'mismatch'].includes(dose.status) ? <Note text={`Scanning opens 30 minutes before the dose time (${timeLabel(dose.due - 1800, zone)}).`} /> : null}
      </Card>
      {problem ? <Card tone="rose"><Text style={{ color: C.rose, fontSize: 13 }}>{problem}</Text></Card> : null}
      {result && verdict ? (
        <Card tone={result.overall_verdict === 'green' ? 'green' : result.overall_verdict === 'red' ? 'rose' : 'gold'}>
          <Row between>
            <Row>
              <View style={[sx.verdictBadge, { backgroundColor: verdict.tone }]}>
                <Text style={{ fontSize: 26, color: '#fff' }}>{result.overall_verdict === 'green' ? '●' : result.overall_verdict === 'red' ? '▲' : '■'}</Text>
                <Text style={{ position: 'absolute', fontSize: 12, fontWeight: '800', color: '#fff' }}>{result.overall_verdict === 'green' ? '✓' : result.overall_verdict === 'red' ? '✕' : '?'}</Text>
              </View>
              <Text style={[sx.bigName, { color: verdict.tone }]}>{verdict.title}</Text>
            </Row>
            <Pill text={verdict.label} tone={result.overall_verdict === 'green' ? 'ok' : result.overall_verdict === 'red' ? 'bad' : 'warn'} />
          </Row>
          <Text style={sx.body}>{scanMessages[result.reason_code] ?? 'Check this package with your pharmacist.'}</Text>
          <Row>
            <Btn label="Hear result" style={{ flex: 1 }} onPress={() => speak(verdictSpeech(result.overall_verdict, ctx.lang), ctx.lang)} />
            <Btn label="Hear recorded guide" style={{ flex: 1 }} onPress={() => ctx.cue('guide.audio')} />
          </Row>
          {result.overall_verdict === 'green' && dose.can_record ? (
            <>
              <Text style={sx.label}>HOW MANY DID YOU TAKE?</Text>
              <TextInput accessibilityLabel="Quantity actually taken" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" style={sx.qtyInput} />
              <Btn label="Confirm taken" icon="✓" variant="primary" disabled={busy} onPress={() => { void confirm(); }} />
            </>
          ) : result.overall_verdict === 'green' && !dose.can_record && dose.status !== 'taken' ? <Note text={`Confirmation opens at the dose time (${timeLabel(dose.due, zone)}).`} /> : null}
          {result.overall_verdict !== 'green' ? <Btn label="Send this result for pharmacist review" icon="✋" disabled={busy} onPress={() => { void askCaregiver(); }} /> : null}
        </Card>
      ) : null}
      {!['taken', 'skipped'].includes(dose.status) ? (
        <Row>
          <Btn label="I have the old pack" style={{ flex: 1 }} onPress={() => ctx.addHelp('old_plan')} />
          <Btn label="Skip this dose" style={{ flex: 1 }} disabled={busy} onPress={() => { void skip(); }} />
        </Row>
      ) : null}
      <Btn label="All medicines" variant="ghost" onPress={() => ctx.go('scan-all')} />
    </Screen>
  );
}

const sx = StyleSheet.create({
  kicker: { fontSize: 10, letterSpacing: 1.5, fontWeight: '800', color: C.muted },
  body: { fontSize: 14, color: C.ink, lineHeight: 21 },
  tiny: { fontSize: 12, color: C.muted, lineHeight: 17 },
  rowTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  time: { fontSize: 15, fontWeight: '800', color: C.ink },
  bigCount: { fontSize: 36, fontFamily: serif, fontWeight: '700', color: C.ink, lineHeight: 40 },
  bigName: { fontSize: 24, fontFamily: serif, fontWeight: '700', color: C.ink, lineHeight: 29 },
  label: { fontSize: 11, fontWeight: '800', color: C.ink2, letterSpacing: 0.8, marginBottom: 4 },
  area: { minHeight: 88, borderWidth: 1, borderColor: C.line, borderRadius: 14, backgroundColor: C.white, padding: 12, color: C.ink, fontSize: 14, textAlignVertical: 'top' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  checkBox: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  paperBack: { position: 'absolute', width: 150, height: 120, borderRadius: 10, backgroundColor: '#e7d9b8', transform: [{ rotate: '8deg' }], top: 14, left: '36%' },
  paperFront: { width: 170, height: 130, borderRadius: 10, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, padding: 14, gap: 7, transform: [{ rotate: '-4deg' }] },
  paperHead: { fontSize: 11, fontWeight: '800', letterSpacing: 2, color: C.ink },
  paperLine: { height: 6, borderRadius: 3, backgroundColor: '#d8d2c2' },
  viewfinder: { height: 430, borderWidth: 1, borderColor: '#33453f', borderRadius: 26, backgroundColor: '#0c1211', alignItems: 'center', justifyContent: 'center', marginTop: 6, overflow: 'hidden' },
  corner: { position: 'absolute', width: 42, height: 42, borderColor: C.gold, borderRadius: 4 },
  paperInFrame: { width: '78%', backgroundColor: '#f4f1e6', borderRadius: 8, padding: 16, gap: 8, transform: [{ rotate: '-5deg' }] },
  shutterOuter: { alignSelf: 'center', width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  shutterInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.gold },
  stageRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  stageDot: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#b9c0ba', alignItems: 'center', justifyContent: 'center' },
  extractRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#eee8da' },
  extractNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', gap: 10, paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: '#eee8da' },
  metaKey: { width: 100, fontSize: 12, fontWeight: '700', color: C.muted },
  metaVal: { flex: 1, fontSize: 14, color: C.ink, lineHeight: 20 },
  emblem: { width: 68, height: 68, borderRadius: 34, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: C.gold },
  carton: { backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 16, alignItems: 'center', gap: 10, minHeight: 150, justifyContent: 'center' },
  cartonBrand: { fontSize: 18, fontFamily: serif, fontWeight: '700', color: C.ink, letterSpacing: 1 },
  cartonPhoto: { width: '100%', height: 110, borderRadius: 10 },
  cartonNote: { fontSize: 12, color: C.muted },
  chip: { borderWidth: 1, borderColor: C.line, backgroundColor: C.card, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  chipTxt: { fontSize: 13, fontWeight: '700', color: C.ink },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.line },
  qtyInput: { borderWidth: 1, borderColor: C.line, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: C.white, color: C.ink, fontSize: 26, fontWeight: '700', textAlign: 'center' },
  scanBox: { gap: 8 },
  scanCam: { width: '100%', height: 240, borderRadius: 16, overflow: 'hidden', backgroundColor: '#0c1211' },
  verdictBadge: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
