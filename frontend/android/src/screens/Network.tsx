import React, { useState } from 'react';
import { Linking, Share, StyleSheet, TouchableOpacity, View } from 'react-native';
import { C, serif } from '../theme';
import { Bar, Btn, Card, Empty, Field, Note, Pill, Row, Screen, Section, Text, ToggleRow } from '../ui';
import { doseLabel, pretty, request, shortId, statusTone, strengthLabel, timeLabel, type Dose } from '../api';
import type { Ctx } from '../ctx';

const ROLES = ['Family', 'Caregiver', 'Pharmacist', 'Doctor'];

function callNumber(number: string, ctx: Ctx) {
  if (!number.trim()) { ctx.setMessage('Add a phone number first.'); return; }
  Linking.openURL('tel:' + number.replace(/\s+/g, '')).catch(() => ctx.setMessage('Your phone could not start a call.'));
}

export function ConnectScreen({ ctx }: { ctx: Ctx }) {
  const [mode, setMode] = useState<'patient' | 'caregiver'>('patient');
  const [invite, setInvite] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [lastCode, setLastCode] = useState('');
  const create = async () => {
    setBusy(true); ctx.setMessage(''); setLastCode('');
    try {
      const result = await request<{ code: string }>('/api/caregiver/invite', ctx.token, 'POST');
      setLastCode(result.code); setInvite(result.code);
    } catch (error: any) { ctx.setMessage(error?.message ?? 'Could not create an invitation'); }
    finally { setBusy(false); }
  };
  const share = async () => { if (lastCode) await Share.share({ message: `Dose Rehearsal read-only caregiver code (valid 1 hour, single use): ${lastCode}` }).catch(() => undefined); };
  const accept = async () => {
    if (!code.trim()) { ctx.setMessage('Enter the invitation code'); return; }
    setBusy(true); ctx.setMessage('');
    try {
      await request('/api/caregiver/accept', ctx.token, 'POST', { code: code.trim() });
      setCode(''); await ctx.reload(); ctx.go('family');
    } catch (error: any) { ctx.setMessage(error?.message ?? 'Invitation unavailable'); }
    finally { setBusy(false); }
  };
  const revoke = async () => {
    try { await request('/api/caregiver/access', ctx.token, 'DELETE'); await ctx.reload(); ctx.setMessage('Caregiver access revoked'); }
    catch (error: any) { ctx.setMessage(error?.message ?? 'Could not revoke access'); }
  };
  return (
    <Screen kicker="29 / 44 · CAREGIVER EXPERIENCE · CONNECT TO PATIENT" title="Connect to patient" onBack={ctx.back} subtitle="A secure, consent-first link between one patient and one caregiver.">
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 8 }}>
          <View style={[sx.node, { backgroundColor: C.greenSoft }]}><Text style={sx.nodeTxt}>P</Text></View>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <View style={{ height: 2, backgroundColor: C.green, width: '85%' }} />
            <Text style={[sx.tiny, { marginTop: 4 }]}>consent link · read-only</Text>
          </View>
          <View style={[sx.node, { backgroundColor: C.goldSoft }]}><Text style={sx.nodeTxt}>C</Text></View>
        </View>
        <Row>
          <Btn label="I am the patient" style={{ flex: 1 }} variant={mode === 'patient' ? 'primary' : 'soft'} onPress={() => setMode('patient')} />
          <Btn label="I am a caregiver" style={{ flex: 1 }} variant={mode === 'caregiver' ? 'primary' : 'soft'} onPress={() => setMode('caregiver')} />
        </Row>
      </Card>
      {mode === 'patient' ? (
        <Card tone="green">
          <Text style={sx.kicker}>INVITE A TRUSTED PERSON</Text>
          <Text style={sx.rowTitle}>Share one private code</Text>
          <Note text="The code works for one hour and for one caregiver. That person can see your plan and today's doses. They cannot confirm or change anything. Revoke access at any time." />
          {lastCode ? (
            <View style={sx.codeBox}>
              <Text style={sx.label}>ONE-HOUR INVITATION CODE</Text>
              <Text selectable style={sx.codeTxt}>{lastCode}</Text>
              <Row><Btn label="Share code" style={{ flex: 1 }} onPress={() => { void share(); }} /><Btn label="New code" style={{ flex: 1 }} onPress={() => void create()} /></Row>
            </View>
          ) : null}
          <Btn label={busy ? 'Creating…' : lastCode ? 'Create another code' : 'Create invitation code'} icon="＋" variant="primary" disabled={busy} onPress={() => void create()} />
          <Btn label="Revoke caregiver access" variant="ghost" onPress={() => void revoke()} />
        </Card>
      ) : (
        <Card>
          <Text style={sx.kicker}>JOIN A PATIENT</Text>
          <Text style={sx.rowTitle}>Enter an invitation code</Text>
          <Note text="Ask the patient for their one-hour code. You will see a read-only family overview. You cannot confirm doses for them." />
          <Field label="Invitation code" value={code} onChangeText={setCode} placeholder="Paste the long code here" />
          <Btn label={busy ? 'Checking…' : 'Accept read-only invitation'} variant="primary" disabled={busy} onPress={() => void accept()} />
        </Card>
      )}
    </Screen>
  );
}

export function FamilyScreen({ ctx }: { ctx: Ctx }) {
  const overviews = ctx.overviews;
  return (
    <Screen kicker="30 / 44 · CAREGIVER EXPERIENCE · FAMILY OVERVIEW" title="Family overview" onBack={ctx.back} subtitle="People who shared read-only access with you. Values are live from their plans.">
      {overviews.length === 0 ? <Empty icon="👥" title="No linked patients yet" body="Accept a patient's invitation code to see their plan and today's doses here." /> : null}
      {overviews.map((overview, index) => {
        const doses = overview.doses;
        const done = doses.filter((dose) => ['taken', 'partial'].includes(dose.status)).length;
        const pct = overview.adherence.summary.percentage;
        return (
          <Card key={overview.patient_id}>
            <Row between>
              <Row><View style={sx.node}><Text style={sx.nodeTxt}>{(index + 1).toString()}</Text></View>
                <View><Text style={sx.rowTitle}>Patient {shortId(overview.patient_id)}</Text>
                  <Text style={sx.tiny}>{overview.plan ? `Plan version ${overview.plan.version} · ${overview.plan.timezone}` : 'No approved plan'}</Text></View></Row>
              <View style={sx.ring}><Text style={sx.ringTxt}>{pct === null || pct === undefined ? '—' : `${pct}%`}</Text></View>
            </Row>
            <Bar value={done} total={doses.length || 1} tone={done === doses.length && doses.length > 0 ? C.green : C.gold} />
            <Text style={sx.tiny}>{done} of {doses.length} doses confirmed today · {overview.adherence.summary.taken} taken in 30 days · {overview.adherence.streak}-day streak</Text>
            {doses.slice(0, 4).map((dose) => <View key={dose.id} style={sx.listRow}>
              <Text style={sx.time}>{timeLabel(dose.due, overview.plan?.timezone)}</Text>
              <Text style={{ flex: 1, color: C.ink, fontSize: 14 }} numberOfLines={1}>{dose.medicine.medicine_name_as_written} · {doseLabel(dose.medicine)}</Text>
              <Pill text={pretty(dose.status)} tone={statusTone(dose.status)} />
            </View>)}
            <Row>
              <Btn label="Patient profile" style={{ flex: 1 }} variant="primary" onPress={() => ctx.go('patient', { index })} />
              <Btn label="Activity timeline" style={{ flex: 1 }} onPress={() => ctx.go('timeline', { index })} />
            </Row>
          </Card>
        );
      })}
      <Row>
        <Btn label="Connect to a patient" style={{ flex: 1 }} onPress={() => ctx.go('connect')} />
        <Btn label="Refresh" style={{ flex: 1 }} onPress={() => { void ctx.reload(); }} />
      </Row>
      <Note text="Read-only view. Caregivers cannot confirm, skip or change a dose." />
    </Screen>
  );
}

export function PatientScreen({ ctx }: { ctx: Ctx }) {
  const overview = ctx.overviews[ctx.params?.index ?? 0];
  if (!overview) return <Screen kicker="31 / 44 · CAREGIVER EXPERIENCE · PATIENT PROFILE" title="Patient profile" onBack={ctx.back}><Empty icon="👥" title="No patient selected" /><Btn label="Family overview" onPress={() => ctx.go('family')} /></Screen>;
  const plan = overview.plan;
  const doses = overview.doses;
  const done = doses.filter((dose) => ['taken', 'partial'].includes(dose.status)).length;
  return (
    <Screen kicker="31 / 44 · CAREGIVER EXPERIENCE · PATIENT PROFILE" title="Patient profile" onBack={ctx.back} subtitle="Person-first view: who they are, then their day, then their medicines.">
      <Card tone="green">
        <Row>
          <View style={sx.avatar}><Text style={sx.avatarTxt}>P</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={sx.bigName}>Patient {shortId(overview.patient_id)}</Text>
            <Text style={sx.tiny}>Account reference · shared with your consent</Text>
            <View style={{ marginTop: 6 }}><Pill text={`${done} of ${doses.length} doses today`} tone={done === doses.length && doses.length > 0 ? 'ok' : 'warn'} /></View>
          </View>
        </Row>
        <Bar value={done} total={doses.length || 1} tone={done === doses.length && doses.length > 0 ? C.green : C.gold} />
      </Card>
      <Section title="Today's doses">
        {doses.length === 0 ? <Empty title="No doses due today" /> : doses.map((dose) => (
          <Card key={dose.id} style={{ gap: 4 }}>
            <Row between><Text style={sx.rowTitle}>{dose.medicine.medicine_name_as_written}</Text><Pill text={pretty(dose.status)} tone={statusTone(dose.status)} /></Row>
            <Text style={sx.tiny}>{timeLabel(dose.due, plan?.timezone)} · {doseLabel(dose.medicine)} · {pretty(dose.slot)}</Text>
          </Card>
        ))}
      </Section>
      <Section title={plan ? `Medicines · plan version ${plan.version}` : 'Medicines'}>
        {!plan ? <Empty title="No approved plan yet" body="The plan appears after the pharmacist approves it." /> : plan.medications.map((med, index) => (
          <Card key={med.id ?? index} style={{ gap: 4 }}>
            <Row between><Text style={sx.rowTitle}>{med.medicine_name_as_written}</Text><Pill text={pretty(med.frequency_type)} /></Row>
            <Text style={sx.tiny}>{strengthLabel(med)} · {doseLabel(med)} · {(med.schedule ?? []).map((rule) => `${rule.time} ${pretty(rule.slot)}`).join(', ') || 'as written'} · {pretty(med.meal_relation)}</Text>
          </Card>
        ))}
      </Section>
      <Row>
        <Btn label="Activity timeline" style={{ flex: 1 }} variant="primary" onPress={() => ctx.go('timeline', { index: ctx.params?.index ?? 0 })} />
        <Btn label="DoseShield alert" style={{ flex: 1 }} onPress={() => ctx.go('alert')} />
      </Row>
    </Screen>
  );
}

export function TimelineScreen({ ctx }: { ctx: Ctx }) {
  const index = ctx.params?.index;
  const overview = index !== undefined ? ctx.overviews[index] : null;
  const zone = overview?.plan?.timezone;
  const events: { id: string; due: number; title: string; detail: string; status: string; who: string }[] = overview
    ? overview.doses.map((dose) => ({ id: dose.id, due: dose.confirmed_at ?? dose.due, title: dose.medicine.medicine_name_as_written ?? 'Dose', detail: `${doseLabel(dose.medicine)} · ${pretty(dose.slot)}`, status: dose.status, who: `Patient ${shortId(overview.patient_id)}` }))
    : (ctx.today?.doses ?? []).map((dose) => ({ id: dose.id, due: dose.confirmed_at ?? dose.due, title: dose.medicine.medicine_name_as_written ?? 'Dose', detail: `${doseLabel(dose.medicine)} · ${pretty(dose.slot)}`, status: dose.status, who: 'You' }));
  events.sort((a, b) => b.due - a.due);
  const icon: Record<string, string> = { taken: '✓', partial: '◐', skipped: '↷', missed: '!', pending: '○', matched: '◎', needs_review: '?', mismatch: '!' };
  return (
    <Screen kicker="32 / 44 · CAREGIVER EXPERIENCE · ACTIVITY TIMELINE" title="Activity timeline" onBack={ctx.back} subtitle={overview ? `Shared plan of patient ${shortId(overview.patient_id)} · today` : 'Your own doses · today'}>
      {events.length === 0 ? <Empty icon="◔" title="No activity yet" body="Confirmed, skipped and missed doses appear here." /> : events.map((event) => (
        <View key={event.id} style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ width: 34, alignItems: 'center' }}>
            <View style={[sx.eventDot, { backgroundColor: event.status === 'taken' ? C.greenSoft : event.status === 'missed' || event.status === 'mismatch' ? C.roseSoft : C.goldSoft }]}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: event.status === 'taken' ? C.green : event.status === 'missed' || event.status === 'mismatch' ? C.rose : C.amber }}>{icon[event.status] ?? '•'}</Text>
            </View>
            <View style={{ flex: 1, width: 2, backgroundColor: C.line }} />
          </View>
          <Card style={{ flex: 1, gap: 3 }}>
            <Row between><Text style={sx.rowTitle}>{event.title}</Text><Text style={sx.time}>{timeLabel(event.due, zone)}</Text></Row>
            <Text style={sx.tiny}>{event.detail} · {event.who}</Text>
            <Pill text={pretty(event.status)} tone={statusTone(event.status)} />
          </Card>
        </View>
      ))}
      <Note text="Times come from the shared plan. 'Delivered' and 'viewed' states need a notification receipt and are not shown." />
    </Screen>
  );
}

export function AlertScreen({ ctx }: { ctx: Ctx }) {
  const now = Date.now() / 1000;
  const mine: { key: string; dose: Dose; owner: string; index: number | null; zone?: string }[] = [];
  (ctx.today?.doses ?? []).filter((dose) => ['pending', 'needs_review', 'mismatch', 'missed'].includes(dose.status) && dose.due <= now)
    .forEach((dose) => mine.push({ key: dose.id, dose, owner: 'You', index: null, zone: ctx.plan?.timezone }));
  ctx.overviews.forEach((overview, index) => overview.doses.filter((dose) => ['pending', 'needs_review', 'mismatch', 'missed'].includes(dose.status)).forEach((dose) =>
    mine.push({ key: dose.id + index, dose, owner: `Patient ${shortId(overview.patient_id)}`, index, zone: overview.plan?.timezone })));
  const contact = ctx.contacts.find((item) => item.phone);
  return (
    <Screen kicker="33 / 44 · DOSESHIELD NETWORK · DOSESHIELD ALERT" title="DoseShield alert" onBack={ctx.back} subtitle="An unconfirmed dose is not a missed dose. It is a prompt to check in.">
      {mine.length === 0 ? (
        <Card tone="green">
          <Text style={sx.kicker}>NO OPEN ALERTS</Text>
          <Text style={sx.bigName}>Everything due is confirmed</Text>
          <Note text="There is no unconfirmed dose in your care circle right now. DoseShield only alerts for a dose that has passed its time without a report." />
          <Row><Btn label="Trusted contacts" style={{ flex: 1 }} onPress={() => ctx.go('contacts')} /><Btn label="Assist the patient" style={{ flex: 1 }} onPress={() => ctx.go('assist')} /></Row>
        </Card>
      ) : mine.map((item) => (
        <Card key={item.key} tone="rose">
          <Text style={[sx.kicker, { color: C.rose }]}>UNCONFIRMED · NOT YET CONFIRMED</Text>
          <Text style={sx.bigName}>{timeLabel(item.dose.due, item.zone)} · {item.dose.medicine.medicine_name_as_written}</Text>
          <Text style={sx.body}>{doseLabel(item.dose.medicine)} · {pretty(item.dose.slot)} · due {new Date(item.dose.due * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. No confirmation was recorded in the app.</Text>
          <Pill text={`Status: ${pretty(item.dose.status)}`} tone="bad" />
          <Row>
            <Btn label="Contact" icon="✆" style={{ flex: 1 }} variant="primary" onPress={() => callNumber(contact?.phone ?? ctx.profilePhone, ctx)} />
            <Btn label={item.index === null ? 'My history' : 'Timeline'} style={{ flex: 1 }} onPress={() => ctx.go(item.index === null ? 'history' : 'timeline', item.index === null ? {} : { index: item.index })} />
          </Row>
          <Btn label="Open care actions" variant="ghost" onPress={() => ctx.go('assist')} />
        </Card>
      ))}
      <Card tone="gold">
        <Text style={sx.rowTitle}>Not a missed dose</Text>
        <Text style={sx.body}>The person may have taken the medicine without a phone report. Call them first. Never tell someone to take a double dose.</Text>
      </Card>
      <Btn label="Trusted contacts" onPress={() => ctx.go('contacts')} />
      <Btn label="Reminder escalation settings" variant="ghost" onPress={() => ctx.go('reminders')} />
    </Screen>
  );
}

export function AssistScreen({ ctx }: { ctx: Ctx }) {
  const contact = ctx.contacts.find((item) => item.phone) ?? null;
  const lanes: [string, string, string, () => void][] = [
    ['✆', 'Call the patient', 'Use the trusted contact number or the phone saved in the profile.', () => callNumber(contact?.phone ?? ctx.profilePhone, ctx)],
    ['◎', 'Repeat the voice guide', 'Play the approved Tamil guide again so the person hears the pack, amount and time.', () => ctx.cue('guide.audio')],
    ['⚕', 'Ask for pharmacist review', 'Save a review request for the care team. A pharmacist checks the plan before any change.', () => ctx.addHelp('pharmacist_review')],
  ];
  return (
    <Screen kicker="34 / 44 · DOSESHIELD NETWORK · ASSIST THE PATIENT" title="Assist the patient" onBack={ctx.back} subtitle="Three clear care actions. One person stays in control of their dose.">
      {lanes.map(([icon, title, body, onPress]) => (
        <Card key={title}>
          <Row><View style={sx.laneIcon}><Text style={{ fontSize: 20, color: C.green }}>{icon}</Text></View>
            <Text style={sx.bigName}>{title}</Text></Row>
          <Text style={sx.body}>{body}</Text>
          <Btn label={title} variant="primary" onPress={onPress} />
        </Card>
      ))}
      <Card tone="gold">
        <Text style={sx.rowTitle}>Direct-observation note</Text>
        <Text style={sx.body}>Direct observation means someone watches the person take the dose. This app cannot confirm that. Ask the person to confirm in their own app, or note it separately with the pharmacist.</Text>
      </Card>
      <Row>
        <Btn label="Back to alert" style={{ flex: 1 }} onPress={() => ctx.go('alert')} />
        <Btn label="Contacts" style={{ flex: 1 }} onPress={() => ctx.go('contacts')} />
      </Row>
    </Screen>
  );
}

export function ContactsScreen({ ctx }: { ctx: Ctx }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(ROLES[0]);
  const add = () => {
    if (!name.trim() || !phone.trim()) { ctx.setMessage('Add a name and phone number'); return; }
    ctx.saveContacts([...ctx.contacts, { id: `${Date.now()}`, name: name.trim(), role, phone: phone.trim() }]);
    setName(''); setPhone(''); ctx.setMessage('Trusted contact added');
  };
  return (
    <Screen kicker="35 / 44 · DOSESHIELD NETWORK · TRUSTED CONTACTS" title="Trusted contacts" onBack={ctx.back} subtitle="An approved circle of people who may help at dose time.">
      {ctx.contacts.length === 0 ? <Empty icon="👥" title="No trusted contacts yet" body="Add family, a caregiver, a pharmacist or a doctor below." /> :
        ctx.contacts.map((item) => (
          <Card key={item.id}>
            <Row between>
              <View style={{ flex: 1 }}><Text style={sx.rowTitle}>{item.name}</Text><Text style={sx.tiny}>{item.phone}</Text></View>
              <Pill text={item.role} tone={item.role === 'Pharmacist' || item.role === 'Doctor' ? 'ok' : 'info'} />
            </Row>
            <Row>
              <Btn label="Call" icon="✆" style={{ flex: 1 }} onPress={() => callNumber(item.phone, ctx)} />
              <Btn label="Remove" style={{ flex: 1 }} variant="ghost" onPress={() => ctx.saveContacts(ctx.contacts.filter((entry) => entry.id !== item.id))} />
            </Row>
          </Card>
        ))}
      <Card>
        <Section title="Add a trusted contact">
          <Field label="Name" value={name} onChangeText={setName} placeholder="Name" />
          <Field label="Phone" value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" />
          <Text style={sx.label}>ROLE</Text>
          <Row>{ROLES.map((item) => <TouchableOpacity key={item} accessibilityRole="button" accessibilityLabel={item} onPress={() => setRole(item)}
            style={[sx.chip, role === item && { backgroundColor: C.ink, borderColor: C.ink }]}><Text style={[sx.chipTxt, role === item && { color: '#fff' }]}>{item}</Text></TouchableOpacity>)}</Row>
          <Btn label="Save contact" variant="primary" onPress={add} />
        </Section>
      </Card>
      <Card tone="gold">
        <Text style={sx.rowTitle}>Minimum disclosure</Text>
        <Text style={sx.body}>Trusted contacts are stored on this phone. Share only what the person needs to help: the dose time, the pack name and the amount. Do not share account codes or the full prescription.</Text>
      </Card>
    </Screen>
  );
}

export function RemindersScreen({ ctx }: { ctx: Ctx }) {
  const [lead, setLead] = useState(String(ctx.prefs.lead_minutes));
  const [enabled, setEnabled] = useState(ctx.prefs.enabled);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    const minutes = Number(lead);
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 120) { ctx.setMessage('Enter minutes from 0 to 120'); return; }
    setBusy(true); ctx.setMessage('');
    try { await ctx.savePrefs({ enabled, lead_minutes: minutes }); ctx.setMessage('Reminder settings saved'); }
    catch (error: any) { ctx.setMessage(error?.message ?? 'Could not save reminder settings'); }
    finally { setBusy(false); }
  };
  const ladder: [string, string, string][] = [
    ['01', 'First reminder', `${ctx.prefs.lead_minutes} minutes before the dose time`],
    ['02', 'Second reminder', 'At the planned dose time'],
    ['03', 'Check-in', '10 minutes after the dose time'],
    ['04', 'Trusted contact', '20 minutes after · then 30 minutes to the care circle'],
  ];
  return (
    <Screen kicker="36 / 44 · DOSESHIELD NETWORK · REMINDER SETTINGS" title="Reminder settings" onBack={ctx.back} subtitle="A calm ladder from a private nudge to a trusted contact.">
      <Card>
        <ToggleRow icon="🔔" label="Enable dose reminders" note="Sends reminders for due doses on your plan." value={enabled} onChange={setEnabled} />
        <Field label="Minutes before a dose" value={lead} onChangeText={setLead} keyboardType="number-pad" placeholder="0 to 120" />
        <Btn label={busy ? 'Saving…' : 'Save reminder settings'} variant="primary" disabled={busy} onPress={() => void save()} />
        <Note text={ctx.prefs.enabled ? `Saved on the clinic server: ${ctx.prefs.enabled ? 'on' : 'off'} · ${ctx.prefs.lead_minutes} minutes before.` : 'Saved on the clinic server: reminders are off.'} />
      </Card>
      <Section title="Escalation ladder">
        {ladder.map(([n, title, body]) => (
          <Card key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={sx.stepBadge}><Text style={{ fontWeight: '800', color: C.green, fontSize: 12 }}>{n}</Text></View>
            <View style={{ flex: 1 }}><Text style={sx.rowTitle}>{title}</Text><Text style={sx.tiny}>{body}</Text></View>
          </Card>
        ))}
        <Note text="When reminders are on, this phone notifies you ahead of each open dose, at the dose time, and once more 30 minutes later while the dose is still pending. Linked patients' doses are included for an accepted caregiver." />
      </Section>
      <Section title="Private phone reminder">
        <Card>
          <ToggleRow icon="🔕" label="Reminder bell on this phone" note="Uses your signed plan clock and the Asia/Kolkata time zone. Shown as a private notification." value={ctx.bell} onChange={(value) => { void ctx.setBell(value); }} />
          <Note text={ctx.installed?.plan.clock ? `Plan clock: ${ctx.installed.plan.clock} · ${ctx.installed.plan.zone}` : 'The private phone reminder needs a signed plan that contains a clock time.'} />
        </Card>
      </Section>
    </Screen>
  );
}

const sx = StyleSheet.create({
  kicker: { fontSize: 10, letterSpacing: 1.5, fontWeight: '800', color: C.muted },
  body: { fontSize: 14, color: C.ink, lineHeight: 21 },
  tiny: { fontSize: 12, color: C.muted, lineHeight: 17 },
  rowTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  bigName: { fontSize: 23, fontFamily: serif, fontWeight: '700', color: C.ink, lineHeight: 28 },
  label: { fontSize: 11, fontWeight: '800', color: C.ink2, letterSpacing: 0.8, marginBottom: 4 },
  time: { fontSize: 14, fontWeight: '800', color: C.ink, width: 60 },
  node: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.green },
  nodeTxt: { fontSize: 17, fontWeight: '800', color: C.green },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 26, fontFamily: serif, fontWeight: '700', color: C.lime },
  ring: { width: 58, height: 58, borderRadius: 29, borderWidth: 4, borderColor: C.green, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card },
  ringTxt: { fontSize: 14, fontWeight: '800', color: C.green },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#eee8da' },
  codeBox: { backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 12, gap: 6, marginTop: 4 },
  codeTxt: { fontSize: 14, fontWeight: '700', color: C.ink, letterSpacing: 0.4 },
  eventDot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  laneIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  chip: { borderWidth: 1, borderColor: C.line, backgroundColor: C.card, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  chipTxt: { fontSize: 13, fontWeight: '700', color: C.ink },
  stepBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
});
