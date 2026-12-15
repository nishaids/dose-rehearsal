import React, { useState } from 'react';
import { Image, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { C, serif } from '../theme';
import { Bar, Btn, Card, Empty, Note, Pill, Row, Screen, Section, Text } from '../ui';
import { speak, doseSpeech } from '../speak';
import { doseLabel, nextDose, pretty, statusTone, strengthLabel, timeLabel, type Dose } from '../api';
import type { Ctx } from '../ctx';
import { PlanGate } from './Care';

const issueText: Record<string, string> = {
  extra_old_pack: 'Both packs were selected. Use only the current pack.',
  wrong_pack: 'That is the old pack. Choose the current pack.',
  wrong_amount: 'The tablet count does not match the plan.',
  wrong_time: 'Check whether the plan says morning or evening.',
  unsure: 'It is okay to ask the care team. The guide is ready when you are.',
  skip: 'The guide is ready when you are.',
};

function Tablet({ count }: { count: number }) {
  const shown = Math.max(1, Math.min(3, Math.round(count)));
  return <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center', marginVertical: 6 }}>
    {Array.from({ length: shown }).map((_, index) => <View key={index} style={sx.tablet}><View style={sx.tabletScore} /></View>)}
  </View>;
}

export function TakeScreen({ ctx }: { ctx: Ctx }) {
  const dose: Dose | null = ctx.params?.dose ?? nextDose(ctx.today?.doses) ?? null;
  const zone = ctx.plan?.timezone;
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const local = ctx.installed?.plan ?? null;
  const [quantity, setQuantity] = useState(String(dose?.medicine.dose_quantity ?? local?.amount ?? 1));

  const confirm = async (target: Dose) => {
    const amount = Number(quantity);
    if (!Number.isFinite(amount) || amount <= 0) { setProblem('Enter how many you took.'); return; }
    try {
      setBusy(true); setProblem('');
      await ctx.confirmDose(target, amount);
      ctx.go('confirm', { title: 'Dose confirmed', detail: `${target.medicine.medicine_name_as_written} · ${amount} ${target.medicine.dose_unit ?? ''} · ${timeLabel(Date.now() / 1000, zone)}` });
    } catch (error: any) { setProblem(error?.message ?? 'Could not record this dose'); }
    finally { setBusy(false); }
  };
  const skip = async (target: Dose) => {
    try {
      setBusy(true); setProblem('');
      await ctx.skipDose(target);
      ctx.go('confirm', { title: 'Dose skipped', detail: `${target.medicine.medicine_name_as_written} · recorded as skipped · ${timeLabel(Date.now() / 1000, zone)}` });
    } catch (error: any) { setProblem(error?.message ?? 'Could not skip this dose'); }
    finally { setBusy(false); }
  };

  if (!dose && !local) {
    return <Screen kicker="21 / 44 · MEDICATION ROUTINE · TAKE NOW" title="Take now" onBack={ctx.back} subtitle="Your reviewed plan shows the pack, amount, time and food rule here.">
      <PlanGate ctx={ctx} />
    </Screen>;
  }

  if (!dose && local) {
    const amount = local.amount ?? 1;
    return (
      <Screen kicker="21 / 44 · MEDICATION ROUTINE · TAKE NOW" title="Take now" onBack={ctx.back} subtitle={`Offline signed guide · revision ${local.revision}`}>
        <Card tone="gold">
          <Text style={sx.kicker}>DOSE INSTRUCTION SPOTLIGHT</Text>
          {ctx.revisionImage.newer ? <Image source={{ uri: ctx.revisionImage.newer }} style={sx.packImage} resizeMode="contain" /> : null}
          <Tablet count={amount} />
          <Text style={sx.bigAmount}>{amount} whole tablet{amount > 1 ? 's' : ''}</Text>
          <Text style={sx.body}>Time: {local.time === 'morning' ? '☀ Morning' : '☾ Evening'}{local.food ? ` · ${local.food === 'after' ? '🍽 → 💊 After food' : '💊 → 🍽 Before food'}` : ''}</Text>
          <Btn label="▶ Play voice guide" variant="primary" onPress={() => ctx.cue('guide.audio')} />
          <Row>
            <Btn label="Rehearse first" style={{ flex: 1 }} onPress={() => ctx.go('rehearsal')} />
            <Btn label="Voice companion" style={{ flex: 1 }} onPress={() => ctx.go('voice')} />
          </Row>
        </Card>
        <Note text="This plan came from a signed file on your phone. It has no live dose confirmation. Follow it only if it is your current plan." />
      </Screen>
    );
  }

  const activeDose = dose as Dose;
  const med = activeDose.medicine;
  const done = activeDose.status === 'taken';
  const matched = activeDose.status === 'matched' || activeDose.scan?.overall_verdict === 'green';
  return (
    <Screen kicker="21 / 44 · MEDICATION ROUTINE · TAKE NOW" title="Take now" onBack={ctx.back} subtitle={`${pretty(activeDose.slot)} · ${timeLabel(activeDose.due, zone)} · plan version ${activeDose.plan_version}`}>
      <Card tone="gold">
        <Text style={sx.kicker}>DOSE INSTRUCTION SPOTLIGHT</Text>
        <Row between><Text style={[sx.bigName, { flex: 1 }]}>{med.medicine_name_as_written}</Text><Pill text={pretty(activeDose.status)} tone={statusTone(activeDose.status)} /></Row>
        <Tablet count={med.dose_quantity ?? 1} />
        <Text style={sx.bigAmount}>{doseLabel(med) || 'As written'}</Text>
        <Text style={sx.body}>{strengthLabel(med)} · {med.dosage_form} · {pretty(med.meal_relation)}</Text>
        {med.instructions_raw ? <Note text={med.instructions_raw} /> : null}
        <Row>
          <Btn label="▶ Recorded guide" style={{ flex: 1 }} onPress={() => { if (ctx.installed) ctx.cue('guide.audio'); else ctx.setMessage('Import a signed care plan to hear the recorded guide.'); }} />
          <Btn label="Say this dose" style={{ flex: 1 }} onPress={() => speak(doseSpeech(med, ctx.lang), ctx.lang)} />
        </Row>
        <Btn label={ctx.slow ? 'Slow speech: on' : 'Slow speech: off'} variant="ghost" onPress={() => ctx.setSlow(!ctx.slow)} />
      </Card>
      {problem ? <Card tone="rose"><Text style={{ color: C.rose, fontSize: 13 }}>{problem}</Text></Card> : null}
      {done ? (
        <Card tone="green">
          <Text style={sx.rowTitle}>You confirmed this dose</Text>
          <Note text={`Reported amount: ${activeDose.actual ?? med.dose_quantity} ${med.dose_unit ?? ''} at ${timeLabel(activeDose.confirmed_at ?? activeDose.due, zone)}.`} />
          <Row>
            <Btn label="Dose history" style={{ flex: 1 }} onPress={() => ctx.go('history')} />
            <Btn label="Home" style={{ flex: 1 }} variant="primary" onPress={() => ctx.go('home')} />
          </Row>
        </Card>
      ) : (
        <>
          <Card>
            <Text style={sx.rowTitle}>Before you take it</Text>
            <Text style={sx.body}>1. Check the pack name and strength against this screen.</Text>
            <Text style={sx.body}>2. Scan the package in the dose window. A match unlocks confirmation.</Text>
            <Text style={sx.body}>3. Confirm the amount you actually took after you take it.</Text>
            <Btn label="Rehearse the dose" style={{ marginTop: 4 }} onPress={() => ctx.go('rehearsal')} />
          </Card>
          {matched && activeDose.can_record ? (
            <Card tone="green">
              <Text style={sx.label}>HOW MANY DID YOU TAKE?</Text>
              <TextInput accessibilityLabel="Quantity actually taken" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" style={sx.qtyInput} />
              <Btn label={busy ? 'Saving…' : 'Confirm taken'} icon="✓" variant="primary" disabled={busy} onPress={() => { void confirm(activeDose); }} />
            </Card>
          ) : (
            <Card>
              <Text style={sx.rowTitle}>{matched ? 'Confirmation opens at the dose time' : 'Scan the package first'}</Text>
              <Note text={matched ? `You can confirm from ${timeLabel(activeDose.due, zone)}.` : 'A matching package check unlocks the quantity confirmation during the dose window.'} />
              <Btn label="Scan package" icon="◎" variant="primary" onPress={() => ctx.go('matched', { doseId: activeDose.id })} />
            </Card>
          )}
          <Row>
            <Btn label="I did not take it" style={{ flex: 1 }} disabled={busy || !activeDose.can_record} onPress={() => { void skip(activeDose); }} />
            <Btn label="Help" style={{ flex: 1 }} onPress={() => ctx.go('help')} />
          </Row>
          {!activeDose.can_record ? <Note text={`Recording opens at ${timeLabel(activeDose.due, zone)} and closes four hours later.`} /> : null}
        </>
      )}
    </Screen>
  );
}

export function RehearsalScreen({ ctx }: { ctx: Ctx }) {
  const installed = ctx.installed;
  const plan = installed?.plan ?? null;
  const [step, setStep] = useState(0);
  const [pack, setPack] = useState('');
  const [amount, setAmount] = useState(0);
  const [issues, setIssues] = useState<string[] | null>(null);
  const [attempt, setAttempt] = useState(0);

  if (!installed || !plan) {
    return (
      <Screen kicker="22 / 44 · MEDICATION ROUTINE · DOSE REHEARSAL" title="Dose rehearsal" onBack={ctx.back} subtitle="Practise the pack, the amount and the time before you take your medicine.">
        <Card tone="gold">
          <Text style={sx.rowTitle}>Rehearsal needs a signed care plan</Text>
          <Text style={sx.body}>Your care team signs a .dose plan that holds both pack pictures, the tablet count, the time of day and the voice prompts. Import it to start practice.</Text>
          <Btn label="Import signed care plan" icon="▣" variant="primary" onPress={() => { void ctx.importPlan(); }} />
          <Btn label="Add prescription for review" variant="ghost" onPress={() => ctx.go('add-rx')} />
        </Card>
        <Note text="Practice runs fully offline once the signed plan is on this phone." />
      </Screen>
    );
  }

  const reset = () => { ctx.startSession(); setStep(0); setPack(''); setAmount(0); setIssues(null); setAttempt(attempt + 1); };
  const finish = (choice: string, time: string) => {
    const result = ctx.recordAttempt(choice, amount, time);
    setIssues(result.length ? result : []);
    setStep(3);
  };
  const panels: [string, string][] = [['01', 'Check pack'], ['02', 'Dose'], ['03', 'Food cue'], ['04', 'Confirm']];
  const packs = attempt % 2 === 0 ? ['old', 'new'] : ['new', 'old'];
  const food = plan.food ? (plan.food === 'after' ? '🍽 → 💊  After food' : '💊 → 🍽  Before food') : 'No food rule in this plan';

  return (
    <Screen kicker="22 / 44 · MEDICATION ROUTINE · DOSE REHEARSAL" title="Dose rehearsal" onBack={ctx.back} subtitle={`Signed plan revision ${plan.revision} · saved on this phone · practice only`}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {panels.map(([n, label], index) => {
          const active = step === index || (step === 3 && index === 3);
          const done = step > index || step === 3;
          return <View key={n} style={[sx.panelChip, active && { borderColor: C.green, backgroundColor: C.greenSoft }, done && step === 3 && { borderColor: C.green }]}>
            <Text style={[sx.panelNum, (active || (step === 3 && done)) && { color: C.green }]}>{n}</Text>
            <Text style={sx.panelTxt} numberOfLines={1}>{label}</Text>
          </View>;
        })}
      </View>

      {step === 0 ? (
        <Card>
          <Text style={sx.kicker}>CHECK THE PACK</Text>
          <Text style={sx.bigName}>Choose the current pack</Text>
          <Text style={sx.body}>Your plan stopped the old pack. Tap the pack you would take at home.</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {packs.map((id) => (
              <TouchableOpacity key={id} accessibilityRole="button" accessibilityLabel={id === 'new' ? 'Current pack' : 'Old pack'} onPress={() => { setPack(id); setStep(1); }}
                style={sx.packCard}>
                {id === 'new' ? (ctx.revisionImage.newer ? <Image source={{ uri: ctx.revisionImage.newer }} style={sx.packImg} resizeMode="contain" /> : <View style={sx.packPlaceholder}><Text style={{ fontSize: 26 }}>◉</Text></View>)
                  : (ctx.revisionImage.old ? <Image source={{ uri: ctx.revisionImage.old }} style={sx.packImg} resizeMode="contain" /> : <View style={sx.packPlaceholder}><Text style={{ fontSize: 26 }}>◎</Text></View>)}
                <Text style={sx.packLabel}>{id === 'new' ? 'Ring pack' : 'Line pack'}</Text>
                <Text style={sx.tiny}>Tap to choose</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Btn label="Both packs look right to me" onPress={() => { setPack('both'); setStep(1); }} />
          <Row>
            <Btn label="I am not sure" style={{ flex: 1 }} onPress={() => { setPack('unsure'); finish('unsure', ''); }} />
            <Btn label="Skip to guide" style={{ flex: 1 }} variant="ghost" onPress={() => { finish('skip', ''); }} />
          </Row>
        </Card>
      ) : null}

      {step === 1 ? (
        <Card>
          <Text style={sx.kicker}>HOW MANY TABLETS?</Text>
          <Text style={sx.bigName}>Choose the amount</Text>
          <Text style={sx.body}>Count the whole tablets the plan tells you to take at one time.</Text>
          <Row style={{ justifyContent: 'center' }}>
            {[1, 2, 3].map((n) => (
              <TouchableOpacity key={n} accessibilityRole="button" accessibilityLabel={`${n} tablet${n > 1 ? 's' : ''}`} onPress={() => { setAmount(n); setStep(2); }} style={sx.amountBtn}>
                <View style={{ flexDirection: 'row', gap: 5 }}>{Array.from({ length: n }).map((_, i) => <View key={i} style={sx.tabletSmall} />)}</View>
                <Text style={sx.amountTxt}>{n} tablet{n > 1 ? 's' : ''}</Text>
              </TouchableOpacity>
            ))}
          </Row>
          <Row>
            <Btn label="I am not sure" style={{ flex: 1 }} onPress={() => finish('unsure', '')} />
            <Btn label="Skip to guide" style={{ flex: 1 }} variant="ghost" onPress={() => finish('skip', '')} />
          </Row>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card>
          <Text style={sx.kicker}>TIME AND FOOD CUE</Text>
          <Text style={sx.bigName}>What time of day?</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[['morning', '☀', 'Morning'], ['evening', '☾', 'Evening']].map(([id, icon, label]) => (
              <TouchableOpacity key={id} accessibilityRole="button" accessibilityLabel={label} onPress={() => finish(pack, id)} style={sx.timeBtn}>
                <Text style={{ fontSize: 30, color: C.green }}>{icon}</Text>
                <Text style={sx.amountTxt}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Card tone="gold"><Text style={sx.body}>{food}</Text></Card>
          <Row>
            <Btn label="I am not sure" style={{ flex: 1 }} onPress={() => finish('unsure', '')} />
            <Btn label="Skip to guide" style={{ flex: 1 }} variant="ghost" onPress={() => finish('skip', '')} />
          </Row>
        </Card>
      ) : null}

      {step === 3 && issues ? (
        issues.length === 0 ? (
          <Card tone="green">
            <Text style={sx.kicker}>PANEL 04 · CONFIRMATION</Text>
            <Text style={[sx.bigName, { color: C.green }]}>Well done</Text>
            <Text style={sx.body}>You chose the current pack, {amount} tablet{amount > 1 ? 's' : ''} and the right time of day. This was practice. Nothing was recorded as taken.</Text>
            <Btn label="Practise once more" onPress={reset} />
            <Btn label="Go to my guide" variant="primary" onPress={() => ctx.go('voice')} />
          </Card>
        ) : (
          <Card tone="rose">
            <Text style={sx.kicker}>LET'S CHECK TOGETHER</Text>
            <Text style={[sx.bigName, { color: C.rose }]}>Not quite yet</Text>
            {issues.map((issue) => <Text key={issue} style={sx.body}>• {issueText[issue] ?? issue}</Text>)}
            {ctx.revisionImage.newer ? <Image source={{ uri: ctx.revisionImage.newer }} style={sx.packImage} resizeMode="contain" /> : null}
            <Btn label="Try again" icon="↻" variant="primary" onPress={reset} />
            <Btn label="Listen to the guide" onPress={() => ctx.go('voice')} />
          </Card>
        )
      ) : null}
      <Note text="Practice attempts and help requests are saved on this phone. 'Return this summary' in Dose history shares them with your care team." />
    </Screen>
  );
}

export function ConfirmScreen({ ctx }: { ctx: Ctx }) {
  const title: string = ctx.params?.title ?? 'Confirmation saved';
  const detail: string = ctx.params?.detail ?? 'Your report was saved on your account.';
  const now = new Date();
  const stamp = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return (
    <Screen kicker="23 / 44 · MEDICATION ROUTINE · CONFIRMATION" title="Confirmation" onBack={ctx.back} subtitle="A clear receipt of what you reported.">
      <Card tone="green">
        <View style={sx.receipt}>
          <Text style={sx.kicker}>DOSE RECEIPT</Text>
          <Text style={{ fontSize: 37, fontFamily: serif, fontWeight: '700', color: C.ink, marginTop: 4 }}>{stamp}</Text>
          <Text style={{ fontSize: 11, color: C.muted, letterSpacing: 1.4, fontWeight: '800' }}>{now.toLocaleDateString()}</Text>
          <View style={sx.receiptDivider} />
          <Text style={[sx.bigName, { color: C.green }]}>{title}</Text>
          <Text style={sx.body}>{detail}</Text>
          <View style={sx.receiptDivider} />
          <Text style={sx.tiny}>Patient-reported confirmation. This is not a sensor reading.</Text>
          {ctx.helpLog.length > 0 ? <Text style={sx.tiny}>Self-reported help on file: {ctx.helpLog.length}</Text> : null}
        </View>
      </Card>
      <Row>
        <Btn label="Home" icon="⌂" variant="primary" style={{ flex: 1 }} onPress={() => ctx.go('home')} />
        <Btn label="Dose history" icon="◔" style={{ flex: 1 }} onPress={() => ctx.go('history')} />
      </Row>
      <Btn label="Voice companion" icon="◎" variant="ghost" onPress={() => ctx.go('voice')} />
    </Screen>
  );
}

const sx = StyleSheet.create({
  kicker: { fontSize: 10, letterSpacing: 1.5, fontWeight: '800', color: C.muted },
  body: { fontSize: 14, color: C.ink, lineHeight: 21 },
  tiny: { fontSize: 12, color: C.muted, lineHeight: 17 },
  rowTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  bigName: { fontSize: 25, fontFamily: serif, fontWeight: '700', color: C.ink, lineHeight: 30 },
  bigAmount: { fontSize: 30, fontFamily: serif, fontWeight: '700', color: C.ink, textAlign: 'center' },
  label: { fontSize: 11, fontWeight: '800', color: C.ink2, letterSpacing: 0.8, marginBottom: 4 },
  tablet: { width: 62, height: 34, borderRadius: 17, backgroundColor: '#fffdf4', borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  tabletScore: { width: 20, height: 2, backgroundColor: C.line },
  tabletSmall: { width: 16, height: 10, borderRadius: 5, backgroundColor: '#fffdf4', borderWidth: 1, borderColor: C.line },
  packImage: { width: '100%', height: 170, borderRadius: 14, backgroundColor: C.white, marginVertical: 4 },
  packCard: { flex: 1, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 10, alignItems: 'center', gap: 4 },
  packImg: { width: '100%', height: 130 },
  packPlaceholder: { height: 130, alignItems: 'center', justifyContent: 'center' },
  packLabel: { fontSize: 14, fontWeight: '700', color: C.ink },
  panelChip: { flex: 1, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, borderRadius: 14, paddingVertical: 8, alignItems: 'center' },
  panelNum: { fontSize: 12, fontWeight: '800', color: C.muted },
  panelTxt: { fontSize: 10, fontWeight: '700', color: C.ink },
  amountBtn: { width: 94, paddingVertical: 14, alignItems: 'center', gap: 8, borderRadius: 18, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  amountTxt: { fontSize: 14, fontWeight: '700', color: C.ink },
  timeBtn: { flex: 1, paddingVertical: 18, alignItems: 'center', gap: 6, borderRadius: 20, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  qtyInput: { borderWidth: 1, borderColor: C.line, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: C.white, color: C.ink, fontSize: 26, fontWeight: '700', textAlign: 'center' },
  receipt: { backgroundColor: C.card, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: C.line, gap: 4 },
  receiptDivider: { height: 1, backgroundColor: C.line, marginVertical: 8, borderStyle: 'dashed' },
});
