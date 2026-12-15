import React, { useState } from 'react';
import { Linking, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import RNFS from 'react-native-fs';
import { C, serif } from '../theme';
import { t } from '../i18n';
import { Bar, Btn, Card, Empty, Field, Note, Pill, Row, Screen, Section, Text, ToggleRow } from '../ui';
import { doseLabel, nextDose, pretty, statusTone, strengthLabel, timeLabel, type Dose, type Med } from '../api';
import type { Ctx } from '../ctx';

export const medKey = (med: Med) => med.canonical ?? med.medicine_name_as_written ?? med.id ?? 'medicine';
const dayName = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString([], { weekday: 'short' });
const dayNum = (iso: string) => Number(iso.slice(8, 10));

export function PlanGate({ ctx }: { ctx: Ctx }) {
  return (
    <Card>
      <Text style={{ fontSize: 19, fontFamily: serif, fontWeight: '700', color: C.ink }}>No reviewed plan yet</Text>
      <Note text="Add a fictional prescription for your pharmacist to review. You can also import a signed .dose care plan from your care team." />
      <Btn label="Add prescription" icon="＋" variant="primary" onPress={() => ctx.go('add-rx')} />
      <Btn label="Import signed care plan" icon="▣" onPress={() => { void ctx.importPlan(); }} />
    </Card>
  );
}

function DoseRow({ ctx, dose }: { ctx: Ctx; dose: Dose }) {
  const zone = ctx.plan?.timezone;
  return (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${dose.medicine.medicine_name_as_written} ${timeLabel(dose.due, zone)} ${dose.status}`}
      onPress={() => ctx.go('take', { dose })} style={sx.listRow}>
      <View style={{ width: 54 }}>
        <Text style={sx.time}>{timeLabel(dose.due, zone)}</Text>
        <Text style={sx.tiny}>{pretty(dose.slot)}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={sx.rowTitle}>{dose.medicine.medicine_name_as_written}</Text>
        <Text style={sx.tiny}>{strengthLabel(dose.medicine)} · {doseLabel(dose.medicine)}</Text>
      </View>
      <Pill text={pretty(dose.status)} tone={statusTone(dose.status)} />
    </TouchableOpacity>
  );
}

export function HomeScreen({ ctx }: { ctx: Ctx }) {
  const doses = ctx.today?.doses ?? [];
  const done = doses.filter((dose) => dose.status === 'taken' || dose.status === 'partial').length;
  const next = nextDose(doses);
  const zone = ctx.plan?.timezone;
  const today = doses.find((dose) => dose.status === 'taken');
  if (ctx.simple) {
    return (
      <Screen kicker="06 / 44 · HOME · SIMPLE MODE" title={ctx.plan ? 'Your medicine today' : 'Welcome'} subtitle={ctx.plan ? `${done} of ${doses.length} doses done` : undefined}>
        {ctx.plan ? <Card tone="green">
          <Text style={sx.bigCount}>{done} / {doses.length}</Text>
          <Note text="doses marked as taken today" />
          <Bar value={done} total={doses.length || 1} />
        </Card> : <PlanGate ctx={ctx} />}
        {next ? <Card>
          <Text style={sx.kicker}>NEXT DOSE · {timeLabel(next.due, zone)}</Text>
          <Text style={sx.bigName}>{next.medicine.medicine_name_as_written}</Text>
          <Text style={sx.body}>{doseLabel(next.medicine)} · {pretty(next.medicine.meal_relation)}</Text>
          <Btn label="Take now" icon="▶" variant="primary" onPress={() => ctx.go('take', { dose: next })} />
        </Card> : null}
        <Row><Btn label="My medicines" style={{ flex: 1 }} onPress={() => ctx.go('medicines')} /><Btn label="Help" style={{ flex: 1 }} onPress={() => ctx.go('help')} /></Row>
      </Screen>
    );
  }
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const pct = doses.length ? Math.round((done / doses.length) * 100) : 0;
  return (
    <Screen kicker="06 / 44 · PATIENT EXPERIENCE · HOME" title={`${greeting}${ctx.user?.name ? ', ' + ctx.user.name.split(' ')[0] : ''}`}
      subtitle={ctx.plan ? `Plan version ${ctx.plan.version} · ${ctx.plan.timezone}` : 'Your daily medicine cockpit'}
      right={<TouchableOpacity accessibilityRole="button" accessibilityLabel="Profile" onPress={() => ctx.go(ctx.token ? 'profile' : 'welcome')} style={sx.iconBtn}><Text style={{ fontSize: 18 }}>👤</Text></TouchableOpacity>}>
      {!ctx.plan && !ctx.installed ? <PlanGate ctx={ctx} /> : null}
      {ctx.plan ? (
        <View style={sx.hero}>
          <Row between>
            <View><Text style={sx.heroKicker}>TODAY’S PROGRESS</Text><Text style={sx.heroCount}>{done} of {doses.length} doses</Text></View>
            <View style={sx.heroRing}><Text style={sx.heroRingTxt}>{pct}%</Text></View>
          </Row>
          <Bar value={done} total={doses.length || 1} tone={C.lime} />
          {doses.length === 0 ? <Text style={sx.heroNote}>No scheduled doses today.</Text> : null}
          {next ? (
            <View style={sx.nextBox}>
              <View style={{ flex: 1 }}>
                <Text style={sx.heroKicker}>NEXT DOSE</Text>
                <Text style={sx.nextName}>{next.medicine.medicine_name_as_written}</Text>
                <Text style={sx.heroNote}>{doseLabel(next.medicine) || '1 tablet'} · {pretty(next.slot)} · {timeLabel(next.due, zone)}</Text>
              </View>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Take now" onPress={() => ctx.go('take', { dose: next })} style={sx.takeBtn}>
                <Text style={sx.takeBtnTxt}>TAKE NOW</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={sx.nextBox}>
              <View style={{ flex: 1 }}>
                <Text style={sx.heroKicker}>ALL DONE</Text>
                <Text style={sx.nextName}>{t(ctx.lang, 'all_done')}</Text>
                <Text style={sx.heroNote}>{today ? `Last confirmed dose at ${timeLabel(today.confirmed_at ?? today.due, zone)}.` : 'No open doses remain.'}</Text>
              </View>
            </View>
          )}
          {doses.slice(0, 4).map((dose) => <View key={dose.id} style={sx.heroRow}>
            <Text style={sx.heroTime}>{timeLabel(dose.due, zone)}</Text>
            <Text style={sx.heroMed} numberOfLines={1}>{dose.medicine.medicine_name_as_written}</Text>
            <Pill text={pretty(dose.status)} tone={statusTone(dose.status)} />
          </View>)}
          <Row>
            <Btn label="Open daily plan" variant="primary" style={{ flex: 1 }} onPress={() => ctx.go('plan')} />
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Rehearse" onPress={() => ctx.go('rehearsal')} style={sx.heroLink}>
              <Text style={sx.heroLinkTxt}>Rehearse</Text>
            </TouchableOpacity>
          </Row>
        </View>
      ) : null}
      {ctx.plan ? (
        <Btn label="Scan a medicine" icon="◎" variant="dark" onPress={() => ctx.go('scan-all')} />
      ) : null}
      {ctx.installed ? (
        <Card>
          <Row between><Text style={sx.rowTitle}>Offline signed guide</Text><Pill text={`Revision ${ctx.installed.plan.revision}`} tone="ok" /></Row>
          <Note text="Saved on this phone and signed by your care team. It works without internet." />
          <Row>
            <Btn label="Rehearse dose" style={{ flex: 1 }} onPress={() => ctx.go('rehearsal')} />
            <Btn label="Listen to guide" style={{ flex: 1 }} onPress={() => ctx.go('voice')} />
          </Row>
        </Card>
      ) : null}
      <Section title="Explore">
        <View style={sx.tileGrid}>
          {([
            ['▤', 'Daily plan', 'plan'], ['◐', 'My medicines', 'medicines'], ['＋', 'Add prescription', 'add-rx'], ['◎', 'Voice companion', 'voice'],
            ['◔', 'Dose history', 'history'], ['▦', 'Medicine stock', 'stock'], ['▧', 'Current medicines', 'current'], ['⛨', 'DoseShield alert', 'alert'],
            ['👥', 'Family overview', 'family'], ['✋', t(ctx.lang, 'help'), 'help'], ['⚙', t(ctx.lang, 'settings'), 'settings'], ['✓', 'Plan completed', 'completed'],
          ] as [string, string, string][]).map(([icon, label, to]) => (
            <TouchableOpacity key={to} accessibilityRole="button" accessibilityLabel={label} onPress={() => ctx.go(to)} style={sx.tile}>
              <Text style={sx.tileIcon}>{icon}</Text><Text style={sx.tileTxt}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>
    </Screen>
  );
}

function occursOn(med: Med, iso: string) {
  if (med.frequency_type === 'prn' || med.frequency_type === 'unclear') return false;
  if (med.start_date && iso < med.start_date) return false;
  if (med.end_date && iso > med.end_date) return false;
  const date = new Date(iso + 'T12:00:00');
  if (med.frequency_type === 'weekly') {
    const weekday = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    return (med.weekday ?? '').toLowerCase() === weekday;
  }
  if (med.frequency_type === 'every_n_days') {
    if (!med.start_date || !med.interval_days) return false;
    const diff = Math.round((date.getTime() - new Date(med.start_date + 'T12:00:00').getTime()) / 86400000);
    return diff >= 0 && diff % med.interval_days === 0;
  }
  if (med.frequency_type === 'specific_dates') return (med.specific_dates ?? []).includes(iso);
  return true;
}

function plannedFor(ctx: Ctx, iso: string) {
  const plan = ctx.plan;
  if (!plan) return [] as { slot: string; time: string; med: Med }[];
  const out: { slot: string; time: string; med: Med }[] = [];
  for (const med of plan.medications) {
    if (!occursOn(med, iso)) continue;
    for (const rule of med.schedule ?? []) out.push({ slot: rule.slot, time: rule.time, med });
  }
  return out.sort((a, b) => a.time.localeCompare(b.time));
}

function ScheduleSections({ meds }: { meds: Med[] }) {
  const weekly = meds.filter((med) => med.frequency_type === 'weekly');
  const interval = meds.filter((med) => med.frequency_type === 'every_n_days');
  const dates = meds.filter((med) => med.frequency_type === 'specific_dates');
  const prn = meds.filter((med) => med.frequency_type === 'prn');
  const times = (med: Med) => (med.schedule ?? []).map((rule) => rule.time).join(', ') || (med.clock_times ?? []).join(', ');
  return (
    <>
      {weekly.length > 0 ? <Section title="Weekly medicines">
        {weekly.map((med) => <Card key={med.id ?? med.medicine_name_as_written} style={{ gap: 3 }}>
          <Row between><Text style={sx.rowTitle}>{med.medicine_name_as_written}</Text><Pill text={`Every ${med.weekday ?? 'week'}`} tone="info" /></Row>
          <Text style={sx.tiny}>{strengthLabel(med)} · {doseLabel(med)} · {times(med)} · {pretty(med.meal_relation)}</Text>
          {med.instructions_raw ? <Text style={sx.tiny}>{med.instructions_raw}</Text> : null}
        </Card>)}
      </Section> : null}
      {interval.length > 0 ? <Section title="Every N days">
        {interval.map((med) => <Card key={med.id ?? med.medicine_name_as_written} style={{ gap: 3 }}>
          <Row between><Text style={sx.rowTitle}>{med.medicine_name_as_written}</Text><Pill text={`Every ${med.interval_days} days`} tone="info" /></Row>
          <Text style={sx.tiny}>{strengthLabel(med)} · {doseLabel(med)} · {times(med)} · from {med.start_date ?? 'approval'}{med.end_date ? ` to ${med.end_date}` : ''}</Text>
          {med.instructions_raw ? <Text style={sx.tiny}>{med.instructions_raw}</Text> : null}
        </Card>)}
      </Section> : null}
      {dates.length > 0 ? <Section title="One-time and date-specific">
        {dates.map((med) => <Card key={med.id ?? med.medicine_name_as_written} style={{ gap: 3 }}>
          <Row between><Text style={sx.rowTitle}>{med.medicine_name_as_written}</Text><Pill text="Specific dates" tone="info" /></Row>
          <Text style={sx.tiny}>{strengthLabel(med)} · {doseLabel(med)} · {times(med)} · dates: {(med.specific_dates ?? []).join(', ') || 'as reviewed'}</Text>
          {med.instructions_raw ? <Text style={sx.tiny}>{med.instructions_raw}</Text> : null}
        </Card>)}
      </Section> : null}
      {prn.length > 0 ? <Section title="As needed · PRN">
        {prn.map((med) => <Card key={med.id ?? med.medicine_name_as_written} style={{ gap: 3 }}>
          <Row between><Text style={sx.rowTitle}>{med.medicine_name_as_written}</Text><Pill text="PRN" tone="warn" /></Row>
          <Text style={sx.tiny}>{strengthLabel(med)} · {doseLabel(med)} · as needed, no fixed time</Text>
          {med.instructions_raw ? <Text style={sx.body}>{med.instructions_raw}</Text> : null}
        </Card>)}
      </Section> : null}
    </>
  );
}

export function PlanScreen({ ctx }: { ctx: Ctx }) {
  const isoDays = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
  const [selected, setSelected] = useState(isoDays[0]);
  const isToday = ctx.today?.day === selected;
  const doses = isToday ? ctx.today?.doses ?? [] : [];
  const planned = isToday ? [] : plannedFor(ctx, selected);
  const zone = ctx.plan?.timezone;
  const groups: { slot: string; items: { key: string; time: string; name: string; detail: string; status?: string; dose?: Dose }[] }[] = [];
  const order = ['morning', 'breakfast', 'afternoon', 'lunch', 'evening', 'dinner', 'bedtime', 'night'];
  const push = (slot: string, item: { key: string; time: string; name: string; detail: string; status?: string; dose?: Dose }) => {
    const group = groups.find((g) => g.slot === slot);
    if (group) group.items.push(item); else groups.push({ slot, items: [item] });
  };
  for (const dose of doses) push(dose.slot, { key: dose.id, time: timeLabel(dose.due, zone), name: dose.medicine.medicine_name_as_written ?? '', detail: `${strengthLabel(dose.medicine)} · ${doseLabel(dose.medicine)}`, status: dose.status, dose });
  for (const item of planned) push(item.slot, { key: item.med.id + item.time, time: item.time, name: item.med.medicine_name_as_written ?? '', detail: `${strengthLabel(item.med)} · ${doseLabel(item.med)}` });
  groups.sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot));
  return (
    <Screen kicker="07 / 44 · PATIENT EXPERIENCE · DAILY PLAN" title="Daily plan" onBack={ctx.back} subtitle={ctx.plan ? `Time zone ${ctx.plan.timezone} · morning, afternoon and evening on one rail` : undefined}>
      {!ctx.plan ? <PlanGate ctx={ctx} /> : (
        <>
          <Card>
            <Text style={sx.kicker}>PLAN SUMMARY</Text>
            <Text style={sx.rowTitle}>Activated {new Date(ctx.plan.approved_at * 1000).toLocaleDateString()}</Text>
            <Text style={sx.tiny}>{ctx.plan.medications.length} active medicine{ctx.plan.medications.length === 1 ? '' : 's'} · version {ctx.plan.version} · {ctx.plan.timezone}</Text>
          </Card>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {isoDays.map((iso) => (
              <TouchableOpacity key={iso} accessibilityRole="button" accessibilityLabel={iso} onPress={() => setSelected(iso)} style={[sx.dateChip, selected === iso && { backgroundColor: C.ink, borderColor: C.ink }]}>
                <Text style={[sx.dateDay, selected === iso && { color: C.gold }]}>{iso === isoDays[0] ? 'Today' : dayName(iso)}</Text>
                <Text style={[sx.dateNum, selected === iso && { color: '#fff' }]}>{dayNum(iso)}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {groups.length === 0 ? <Empty icon="▤" title="No doses on this day" body={isToday ? 'No scheduled doses today.' : 'No scheduled doses for this date in your plan.'} /> : null}
          {groups.map((group) => (
            <View key={group.slot} style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ width: 24, alignItems: 'center' }}>
                <View style={sx.railDot} /><View style={{ flex: 1, width: 2, backgroundColor: C.line, marginVertical: 4 }} />
              </View>
              <View style={{ flex: 1, gap: 8 }}>
                <Text style={sx.kicker}>{pretty(group.slot).toUpperCase()}</Text>
                {group.items.map((item) => {
                  const content = <Card key={item.key} style={{ gap: 4 }}>
                    <Row between><Text style={sx.rowTitle}>{item.name}</Text><Text style={sx.time}>{item.time}</Text></Row>
                    <Text style={sx.tiny}>{item.detail}</Text>
                    {item.status ? <Pill text={pretty(item.status)} tone={statusTone(item.status)} /> : <Pill text="Planned" />}
                  </Card>;
                  return item.dose ? <TouchableOpacity key={item.key} accessibilityRole="button" accessibilityLabel={item.name} onPress={() => ctx.go('take', { dose: item.dose })}>{content}</TouchableOpacity> : content;
                })}
              </View>
            </View>
          ))}
          <ScheduleSections meds={ctx.plan.medications} />
          <Note text="Only today's doses show live confirmation status. Other days show only the dates and weekdays the reviewed plan allows." />
        </>
      )}
    </Screen>
  );
}

export function MedicinesScreen({ ctx }: { ctx: Ctx }) {
  const meds = ctx.plan?.medications ?? [];
  const [filter, setFilter] = useState('All');
  const forms = ['All', ...Array.from(new Set(meds.map((med) => (med.dosage_form ?? 'other').toLowerCase())))];
  const shown = meds.filter((med) => filter === 'All' || (med.dosage_form ?? 'other').toLowerCase() === filter);
  return (
    <Screen kicker="08 / 44 · PATIENT EXPERIENCE · MY MEDICINES" title="My medicines" onBack={ctx.back} subtitle={ctx.plan ? `${meds.length} medicine${meds.length === 1 ? '' : 's'} in plan version ${ctx.plan.version}` : undefined}
      right={<Btn label="＋ Add" variant="primary" onPress={() => ctx.go('add-rx')} style={{ minHeight: 38, paddingVertical: 6 }} />}>
      {!ctx.plan ? <PlanGate ctx={ctx} /> : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {forms.map((form) => <TouchableOpacity key={form} accessibilityRole="button" accessibilityLabel={form} onPress={() => setFilter(form)} style={[sx.chip, filter === form && { backgroundColor: C.ink, borderColor: C.ink }]}><Text style={[sx.chipTxt, filter === form && { color: '#fff' }]}>{form.charAt(0).toUpperCase() + form.slice(1)}</Text></TouchableOpacity>)}
          </View>
          <Row>
            <Btn label="Current medicines" style={{ flex: 1 }} onPress={() => ctx.go('current')} />
            <Btn label="Medicine stock" style={{ flex: 1 }} onPress={() => ctx.go('stock')} />
          </Row>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {shown.map((med) => (
              <TouchableOpacity key={med.id ?? med.medicine_name_as_written} accessibilityRole="button" accessibilityLabel={med.medicine_name_as_written ?? 'medicine'} onPress={() => ctx.go('medicine', { medicine: med })} style={sx.medCard}>
                <View style={sx.capsuleMini}><View style={{ flex: 1, backgroundColor: C.gold }} /><View style={{ flex: 1, backgroundColor: '#eef1e6' }} /></View>
                <Text style={sx.rowTitle} numberOfLines={2}>{med.medicine_name_as_written}</Text>
                <Text style={sx.tiny}>{strengthLabel(med)} · {med.dosage_form}</Text>
                <Text style={sx.tiny}>{doseLabel(med)} · {pretty(med.frequency_type)}</Text>
                <Row style={{ marginTop: 4 }}><Pill text="Active" tone="ok" /><Pill text={(med.schedule ?? []).map((rule) => rule.time).join(', ') || pretty(med.frequency_type)} /></Row>
              </TouchableOpacity>
            ))}
          </View>
          {shown.length === 0 ? <Empty icon="◐" title="No medicine in this filter" body="Choose All to see every medicine in your plan." /> : null}
        </>
      )}
    </Screen>
  );
}

export function MedicineScreen({ ctx }: { ctx: Ctx }) {
  const med: Med | undefined = ctx.params?.medicine;
  if (!med) return <Screen kicker="09 / 44 · MEDICINE DETAILS" title="Medicine details" onBack={ctx.back}><Empty title="No medicine selected" /><Btn label="Back to my medicines" onPress={() => ctx.go('medicines')} /></Screen>;
  return (
    <Screen kicker="09 / 44 · PATIENT EXPERIENCE · MEDICINE DETAILS" title={med.medicine_name_as_written ?? 'Medicine'} onBack={ctx.back} subtitle={med.generic_name ? `Generic name: ${med.generic_name}` : undefined}>
      <Card tone="green">
        <View style={{ alignItems: 'center', paddingVertical: 6 }}>
          <View style={sx.capsuleBig}><View style={{ flex: 1, backgroundColor: C.gold }} /><View style={{ flex: 1, backgroundColor: '#eef1e6' }} /></View>
          <Text style={[sx.bigName, { textAlign: 'center', marginTop: 10 }]}>{doseLabel(med)}</Text>
          <Text style={sx.tiny}>{pretty(med.frequency_type)} · {pretty(med.meal_relation)}</Text>
        </View>
      </Card>
      <Card>
        <Text style={sx.kicker}>DOSAGE METADATA</Text>
        <View style={sx.metaRow}><Text style={sx.metaKey}>Strength</Text><Text style={sx.metaVal}>{strengthLabel(med) || '—'}</Text></View>
        <View style={sx.metaRow}><Text style={sx.metaKey}>Form</Text><Text style={sx.metaVal}>{med.dosage_form ?? '—'}</Text></View>
        <View style={sx.metaRow}><Text style={sx.metaKey}>Dose each time</Text><Text style={sx.metaVal}>{doseLabel(med) || '—'}</Text></View>
        <View style={sx.metaRow}><Text style={sx.metaKey}>Frequency</Text><Text style={sx.metaVal}>{pretty(med.frequency_type)}</Text></View>
        <View style={sx.metaRow}><Text style={sx.metaKey}>Timing</Text><Text style={sx.metaVal}>{(med.schedule ?? []).map((rule) => `${rule.time} · ${pretty(rule.slot)}`).join('\n') || (med.clock_times ?? []).join(', ') || 'As written'}</Text></View>
        <View style={sx.metaRow}><Text style={sx.metaKey}>Food rule</Text><Text style={sx.metaVal}>{pretty(med.meal_relation)}</Text></View>
        {med.frequency_type === 'prn' && <View style={sx.metaRow}><Text style={sx.metaKey}>As needed</Text><Text style={sx.metaVal}>{med.instructions_raw ?? 'Follow the reviewed instruction'}</Text></View>}
      </Card>
      <Card>
        <Text style={sx.kicker}>TIMING AND PACKAGE IDENTITY</Text>
        {med.instructions_raw ? <Text style={sx.body}>{med.instructions_raw}</Text> : null}
        <View style={sx.metaRow}><Text style={sx.metaKey}>Brand</Text><Text style={sx.metaVal}>{med.brand_name ?? '—'}</Text></View>
        <View style={sx.metaRow}><Text style={sx.metaKey}>Start date</Text><Text style={sx.metaVal}>{med.start_date ?? 'From approval'}</Text></View>
        <View style={sx.metaRow}><Text style={sx.metaKey}>End date</Text><Text style={sx.metaVal}>{med.end_date ?? 'Open-ended'}</Text></View>
        {!!(med.aliases ?? []).length && <View style={sx.metaRow}><Text style={sx.metaKey}>Approved aliases</Text><Text style={sx.metaVal}>{(med.aliases ?? []).join(', ')}</Text></View>}
      </Card>
      <Card tone="rose">
        <Text style={{fontSize: 16, fontWeight: '700', color: C.rose}}>Unit warning</Text>
        <Text style={sx.body}>Take only the amount your plan states. The app shows tablets, not milligrams or millilitres. Do not take extra doses if one is missed. Ask your pharmacist if anything is unclear.</Text>
      </Card>
      <Row>
        <Btn label="Rehearse this dose" variant="primary" style={{ flex: 1 }} onPress={() => ctx.go('rehearsal')} />
        <Btn label="Scan a package" style={{ flex: 1 }} onPress={() => ctx.go('scan-all')} />
      </Row>
      <Btn label="Back to my medicines" variant="ghost" onPress={() => ctx.go('medicines')} />
    </Screen>
  );
}

export function CurrentScreen({ ctx }: { ctx: Ctx }) {
  const plan = ctx.plan;
  const history = ctx.history;
  const days = Object.keys(history?.daily ?? {}).sort().slice(-7);
  const columns = days.length ? days : (ctx.today ? [ctx.today.day] : []);
  const cellColor = (day: string) => {
    const row = history?.daily[day];
    if (!row || !row.eligible) return '#ece7da';
    if ((row.percentage ?? 0) >= 100) return C.green;
    if ((row.percentage ?? 0) > 0) return C.gold;
    return C.rose;
  };
  const meds = plan?.medications ?? [];
  return (
    <Screen kicker="10 / 44 · PATIENT EXPERIENCE · CURRENT MEDICATIONS" title="Current medicines" onBack={ctx.back} subtitle={plan ? `Plan version ${plan.version} · last 7 days confirmation` : undefined}>
      {!plan ? <PlanGate ctx={ctx} /> : (
        <>
          <Card>
            <Text style={sx.kicker}>SEVEN DAY HEATMAP</Text>
            <View style={{ flexDirection: 'row', gap: 4, marginTop: 6 }}>
              {columns.map((day) => <View key={day} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <Text style={sx.tiny}>{dayName(day)}</Text>
                <View style={[sx.heatCell, { backgroundColor: cellColor(day) }]} />
                <Text style={sx.tiny}>{day.slice(8)}</Text>
              </View>)}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
              <Row><View style={[sx.legendDot, { backgroundColor: C.green }]} /><Text style={sx.tiny}>All taken</Text></Row>
              <Row><View style={[sx.legendDot, { backgroundColor: C.gold }]} /><Text style={sx.tiny}>Partly taken</Text></Row>
              <Row><View style={[sx.legendDot, { backgroundColor: C.rose }]} /><Text style={sx.tiny}>None taken</Text></Row>
              <Row><View style={[sx.legendDot, { backgroundColor: '#ece7da' }]} /><Text style={sx.tiny}>No due dose</Text></Row>
            </View>
            <Note text="Each cell shows all due doses for that day. Tap a medicine to see its rule." />
          </Card>
          {meds.map((med) => {
            const totals = history?.medicines[med.canonical ?? ''] ?? null;
            const pct = totals?.percentage ?? null;
            return (
              <TouchableOpacity key={med.id ?? med.medicine_name_as_written} accessibilityRole="button" accessibilityLabel={med.medicine_name_as_written ?? 'medicine'} onPress={() => ctx.go('medicine', { medicine: med })}>
                <Card>
                  <Row between><Text style={sx.rowTitle}>{med.medicine_name_as_written}</Text><Pill text={med.frequency_type === 'prn' ? 'As needed' : `${doseLabel(med)} · ${pretty(med.frequency_type)}`} tone="ok" /></Row>
                  <Bar value={pct ?? 0} total={100} tone={pct !== null && pct >= 80 ? C.green : C.gold} />
                  <Text style={sx.tiny}>{pct === null ? 'No due doses recorded yet' : `${pct}% of due doses confirmed (${totals?.taken ?? 0} of ${totals?.eligible ?? 0})`}</Text>
                </Card>
              </TouchableOpacity>
            );
          })}
          <Btn label="Medicine stock" onPress={() => ctx.go('stock')} />
          <Btn label="Refresh history" variant="ghost" onPress={() => { void ctx.reload(); }} />
        </>
      )}
    </Screen>
  );
}

export function StockScreen({ ctx }: { ctx: Ctx }) {
  const meds = ctx.plan?.medications ?? [];
  const [edits, setEdits] = useState<Record<string, string>>({});
  const max = Math.max(10, ...meds.map((med) => ctx.stock[medKey(med)] ?? 0));
  const low = meds.filter((med) => (ctx.stock[medKey(med)] ?? 0) <= 3);
  return (
    <Screen kicker="11 / 44 · PATIENT EXPERIENCE · MEDICINE STOCK" title="Medicine stock" onBack={ctx.back} subtitle="Track how many doses are left at home. Counts stay on this phone.">
      {!ctx.plan ? <PlanGate ctx={ctx} /> : (
        <>
          <Card tone={low.length ? 'rose' : 'green'}>
            <Text style={sx.kicker}>{low.length ? 'LOW STOCK WARNING' : 'STOCK IS HEALTHY'}</Text>
            <Text style={sx.body}>{low.length ? `Low on ${low.map((med) => med.medicine_name_as_written).join(', ')}. Ask your pharmacist for a refill before you run out.` : 'No medicine is low right now. Update the count after each dose.'}</Text>
          </Card>
          {meds.map((med) => {
            const key = medKey(med);
            const count = ctx.stock[key];
            const shown = count ?? 0;
            return (
              <Card key={key}>
                <Row between><Text style={sx.rowTitle}>{med.medicine_name_as_written}</Text><Pill text={count === undefined ? 'Not tracked' : shown <= 3 ? 'Low stock' : 'In stock'} tone={count === undefined ? 'plain' : shown <= 3 ? 'bad' : 'ok'} /></Row>
                <Text style={sx.bigCount}>{count === undefined ? '—' : shown}</Text>
                <Bar value={shown} total={max} tone={shown <= 3 ? C.rose : C.green} />
                <Row>
                  <Btn label="−" style={{ width: 54 }} disabled={shown <= 0} onPress={() => ctx.saveStock({ ...ctx.stock, [key]: Math.max(0, shown - 1) })} />
                  <Btn label="+" style={{ width: 54 }} onPress={() => ctx.saveStock({ ...ctx.stock, [key]: shown + 1 })} />
                  <TextInput accessibilityLabel={`Count for ${med.medicine_name_as_written}`} keyboardType="number-pad" placeholder="Count on hand" placeholderTextColor="#8a968f"
                    value={edits[key] ?? ''} onChangeText={(value) => setEdits({ ...edits, [key]: value })} style={sx.stockInput} />
                  <Btn label="Save" variant="primary" onPress={() => { const n = parseInt(edits[key] ?? '', 10); if (!Number.isNaN(n) && n >= 0) { ctx.saveStock({ ...ctx.stock, [key]: n }); setEdits({ ...edits, [key]: '' }); } }} />
                </Row>
                <Note text="One dose removes the planned tablet count when you confirm a dose in the app." />
              </Card>
            );
          })}
        </>
      )}
    </Screen>
  );
}

const TAMIL_GUIDE = 'வட்டம் உள்ள புதிய பையைப் பாருங்கள். மாலையில் உணவுக்குப் பிறகு ஒரு மாத்திரை. கோடுகள் உள்ள பழைய பையைப் பயன்படுத்த வேண்டாம்.';

export function VoiceScreen({ ctx }: { ctx: Ctx }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.dark }}>
      <Screen kicker="24 / 44 · MEDICATION ROUTINE · VOICE COMPANION" title="Voice companion" onBack={ctx.back} dark
        subtitle="Dim screen, sound on. Listen to your approved guide as often as you need.">
        <View style={{ alignItems: 'center', paddingVertical: 18 }}>
          {[230, 180, 130, 82].map((size, index) => (
            <View key={size} style={[sx.wave, { width: size, height: size, borderRadius: size / 2, opacity: 0.16 + index * 0.14, position: index === 0 ? 'relative' : 'absolute', top: index === 0 ? 0 : (230 - size) / 2 + 0 }]} />
          ))}
          <Text style={{ color: C.lime, fontSize: 30, position: 'absolute', top: 100 }}>◉</Text>
        </View>
        <Text style={{ color: C.paper, fontFamily: serif, fontSize: 21, lineHeight: 32, textAlign: 'center', paddingHorizontal: 6 }}>{TAMIL_GUIDE}</Text>
        <Text style={{ color: '#8fa39a', fontSize: 12, textAlign: 'center' }}>Tamil guide text · Fictional case</Text>
        <View style={{ marginTop: 8, gap: 10 }}>
          <Btn label="▶ Speak guide" variant="primary" onPress={() => ctx.cue('guide.audio')} />
          <Row>
            <Btn label={ctx.slow ? 'Slow: on' : 'Slow: off'} style={{ flex: 1 }} onPress={() => ctx.setSlow(!ctx.slow)} />
            <Btn label="Rehearse first" style={{ flex: 1 }} onPress={() => ctx.go('rehearsal')} />
          </Row>
          {!ctx.installed ? <Note text="Play the recorded voice by importing a signed care plan in Settings." /> : null}
          <Btn label={ctx.installed ? 'Replay reminder sound' : 'Import signed care plan'} variant="ghost" onPress={() => { if (ctx.installed) ctx.cue('reminder.wav'); else void ctx.importPlan(); }} />
        </View>
      </Screen>
    </View>
  );
}

export function HistoryScreen({ ctx }: { ctx: Ctx }) {
  const history = ctx.history;
  const daily = Object.entries(history?.daily ?? {}).sort(([a], [b]) => a.localeCompare(b)).slice(-7);
  const monthly = Object.entries(history?.monthly ?? {}).sort(([a], [b]) => a.localeCompare(b)).slice(-6);
  const medicines = Object.entries(history?.medicines ?? {});
  const slotsToday = Object.entries(history?.slots ?? {});
  const summary = history?.summary;
  const maxScheduled = Math.max(1, ...daily.map(([, row]) => row.scheduled));
  return (
    <Screen kicker="25 / 44 · MEDICATION ROUTINE · DOSE HISTORY" title="Dose history" onBack={ctx.back} subtitle={summary ? `${summary.taken} of ${summary.eligible} due doses confirmed in the last 7 days` : 'No approved plan yet'}
      right={<Btn label="↻" onPress={() => { void ctx.reload(); }} style={{ minHeight: 38, paddingVertical: 6 }} />}>
      {!history ? <PlanGate ctx={ctx} /> : (
        <>
          <Card tone="green">
            <Row between>
              <View><Text style={sx.kicker}>CONFIRMATION RATE</Text><Text style={sx.bigCount}>{summary?.percentage === null || summary?.percentage === undefined ? '—' : `${summary.percentage}%`}</Text>
                <Text style={sx.tiny}>{summary?.taken ?? 0} taken · {summary?.partial ?? 0} partial · {summary?.skipped ?? 0} skipped · {summary?.missed ?? 0} missed</Text></View>
              <View style={sx.ring}><Text style={sx.ringTxt}>{history.streak}d</Text><Text style={[sx.tiny, { marginTop: -2 }]}>streak</Text></View>
            </Row>
          </Card>
          <Card>
            <Text style={sx.kicker}>WEEKLY BARS</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 130, marginTop: 8 }}>
              {daily.map(([day, row]) => {
                const taken = row.taken + row.partial;
                return (
                  <View key={day} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 4 }}>
                    <Text style={sx.tiny}>{row.eligible ? (row.percentage ?? 0) + '%' : '—'}</Text>
                    <View style={{ width: '70%', height: Math.max(4, (taken / maxScheduled) * 88), backgroundColor: taken >= row.scheduled && row.scheduled > 0 ? C.green : C.gold, borderRadius: 6 }} />
                    <Text style={sx.tiny}>{dayName(day)}</Text>
                  </View>
                );
              })}
            </View>
            <View style={sx.divider} />
            <Text style={sx.kicker}>RECENT DAYS</Text>
            {daily.slice().reverse().map(([day, row]) => (
              <View key={day} style={sx.metaRow}>
                <Text style={sx.metaKey}>{day}</Text>
                <Text style={sx.metaVal}>{row.taken} taken · {row.partial} partial · {row.skipped} skipped · {row.missed} missed</Text>
              </View>
            ))}
          </Card>
          {monthly.length > 0 ? <Card>
            <Text style={sx.kicker}>MONTHLY TREND</Text>
            {monthly.map(([month, row]) => <View key={month} style={{ marginTop: 6 }}>
              <Row between><Text style={sx.tiny}>{month}</Text><Text style={sx.tiny}>{row.percentage === null ? '—' : `${row.percentage}%`} · {row.taken}/{row.eligible}</Text></Row>
              <View style={{ marginTop: 3 }}><Bar value={row.percentage ?? 0} total={100} tone={(row.percentage ?? 0) >= 80 ? C.green : C.gold} /></View>
            </View>)}
          </Card> : null}
          {slotsToday.length > 0 ? <Card>
            <Text style={sx.kicker}>TODAY BY TIME SLOT</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
              {slotsToday.map(([slot, row]) => <Pill key={slot} text={`${pretty(slot)} · ${row.taken + row.partial}/${row.scheduled}`} tone={row.scheduled > 0 && row.taken + row.partial >= row.scheduled ? 'ok' : 'warn'} />)}
            </View>
          </Card> : null}
          {medicines.length > 0 ? <Section title="Medicine-wise completion">
            {medicines.map(([name, row]) => <Card key={name} style={{ gap: 4 }}>
              <Row between><Text style={sx.rowTitle}>{name}</Text><Pill text={row.percentage === null ? '—' : `${row.percentage}%`} tone={(row.percentage ?? 0) >= 80 ? 'ok' : 'warn'} /></Row>
              <Bar value={row.percentage ?? 0} total={100} tone={(row.percentage ?? 0) >= 80 ? C.green : C.gold} />
              <Text style={sx.tiny}>{row.taken} taken · {row.partial} partial · {row.skipped} skipped · {row.missed} missed · {row.scheduled} scheduled</Text>
            </Card>)}
          </Section> : null}
          {history.missed.length > 0 ? <Card tone="rose">
            <Text style={sx.kicker}>MISSED DOSES</Text>
            {history.missed.slice(0, 6).map((dose) => <Text key={dose.id} style={sx.body}>{dose.day} · {dose.medicine.medicine_name_as_written} · {doseLabel(dose.medicine)} · plan v{dose.plan_version}</Text>)}
          </Card> : null}
          <Section title="Practice on this phone">
            {ctx.sessions.length === 0 ? <Empty title="No practice yet" body="Use Dose rehearsal to practise the pack, amount and time." /> : ctx.sessions.slice(0, 6).map((session) => (
              <Card key={session.id}>
                <Row between><Text style={sx.rowTitle}>{session.practiceDate}</Text><Pill text={`${session.attempts.length} attempt${session.attempts.length === 1 ? '' : 's'}`} /></Row>
                <Text style={sx.tiny}>Revision {session.revision} · {session.role}{session.help?.length ? ` · help: ${session.help.join(', ')}` : ''}</Text>
                <Btn label="Return this summary" onPress={() => { void ctx.exportSummary(session); }} style={{ minHeight: 38, paddingVertical: 6 }} />
              </Card>
            ))}
          </Section>
        </>
      )}
    </Screen>
  );
}

export function CompletedScreen({ ctx }: { ctx: Ctx }) {
  const plan = ctx.plan;
  const summary = ctx.history?.summary;
  const start = plan ? new Date(plan.approved_at * 1000).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  const end = (() => { const ends = (plan?.medications ?? []).map((med) => med.end_date).filter(Boolean) as string[]; return ends.length ? ends.sort().slice(-1)[0] : null; })();
  const horizon = plan ? new Date(plan.approved_at * 1000 + 10 * 86400000).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  const full = plan ? (plan.medications.length * 10) : 0;
  const taken = summary?.taken ?? 0;
  return (
    <Screen kicker="26 / 44 · MEDICATION ROUTINE · PLAN COMPLETED" title="Completed course archive" onBack={ctx.back} subtitle="A closed folio stays on your file. You can read it again at any time.">
      {!plan ? <PlanGate ctx={ctx} /> : (
        <>
          <Card tone="green">
            <Text style={sx.kicker}>DATE-RANGE RIBBON</Text>
            <Text style={[sx.bigName, { marginTop: 4 }]}>{start} → {end ?? horizon}</Text>
            <Text style={sx.body}>{plan.medications.length} medicine{plan.medications.length === 1 ? '' : 's'} · plan version {plan.version} · {plan.timezone}</Text>
            <Pill text={end ? 'Closed course' : 'Open course · archive preview'} tone={end ? 'ok' : 'warn'} />
          </Card>
          <Card>
            <Row between><View><Text style={sx.kicker}>CONFIRMED DOSES</Text><Text style={sx.bigCount}>{taken}</Text><Text style={sx.tiny}>for this 10-day sample fold</Text></View><View style={sx.ring}><Text style={sx.ringTxt}>{full ? Math.min(100, Math.round((taken / full) * 100)) : 0}%</Text></View></Row>
            <Bar value={taken} total={full || 1} />
            <Note text="The illustration uses a 10-day, 4-medicine sample. Your live totals come from your dose history." />
          </Card>
          <Btn label="Open dose history" icon="◔" variant="primary" onPress={() => ctx.go('history')} />
          <Btn label="Back home" variant="ghost" onPress={() => ctx.go('home')} />
        </>
      )}
    </Screen>
  );
}

export function HelpScreen({ ctx }: { ctx: Ctx }) {
  const callTeam = async () => {
    if (!ctx.profilePhone) { ctx.setMessage('Add a care team phone number in Profile first.'); return; }
    try { await Linking.openURL('tel:' + ctx.profilePhone.replace(/\s+/g, '')); } catch { ctx.setMessage('Your phone could not start a call.'); }
  };
  const tiles: [string, string, () => void][] = [
    ['▶', 'Replay prompt', () => ctx.cue('help.wav')],
    ['✆', 'Call care team', () => { void callTeam(); }],
    ['!', 'Report a problem', () => ctx.addHelp('problem')],
    ['✋', 'Ask for assistance', () => ctx.go('assist')],
  ];
  const reasons: [string, string][] = [
    ['unsure', 'I am not sure about my dose'],
    ['old_plan', 'I have the old plan or old pack'],
    ['missing_pack', 'I cannot find the pack'],
    ['cost', 'I need help with cost'],
    ['staff', 'I want to speak to the care team'],
  ];
  return (
    <Screen kicker="27 / 44 · PATIENT SUPPORT · HELP" title="Help" onBack={ctx.back} subtitle="Pick an action. Ask as often as you need.">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {tiles.map(([icon, label, onPress]) => (
          <TouchableOpacity key={label} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={sx.tileBig}>
            <View style={sx.tileIconWrap}><Text style={{ fontSize: 22, color: C.green }}>{icon}</Text></View>
            <Text style={sx.tileTxt}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Section title="Common questions">
        {reasons.map(([reason, label]) => <Btn key={reason} label={label} onPress={() => ctx.addHelp(reason)} style={{ marginBottom: 8 }} />)}
      </Section>
      {ctx.helpLog.length > 0 ? <Card tone="gold">
        <Row between><Text style={sx.rowTitle}>Saved help requests</Text><Btn label="Clear" variant="ghost" style={{ minHeight: 34, paddingVertical: 4 }} onPress={ctx.clearHelp} /></Row>
        {ctx.helpLog.slice(0, 5).map((item, i) => <Text key={i} style={sx.tiny}>{new Date(item.at).toLocaleString()} · {item.reason}</Text>)}
        <Note text="Requests stay on this phone and are shown to your care team during a follow-up." />
      </Card> : null}
    </Screen>
  );
}

export function SettingsScreen({ ctx }: { ctx: Ctx }) {
  return (
    <Screen kicker="28 / 44 · PATIENT SUPPORT · SETTINGS" title={t(ctx.lang, 'settings')} onBack={ctx.back} subtitle="Privacy, language, accessibility and your account.">
      <Card>
        <Text style={sx.kicker}>PRIVACY SHIELD</Text>
        <Text style={sx.rowTitle}>Your data stays private</Text>
        <Note text="Plans and dose history belong to your account. Question recordings and stock counts stay on this phone. Originals on the clinic server expire after 30 days." />
      </Card>
      <Section title="Language and accessibility">
        <Btn label={`Language · ${ctx.lang === 'en' ? 'English' : ctx.lang === 'ta' ? 'தமிழ்' : 'हिंदी'}`} onPress={() => ctx.go('language')} style={{ marginBottom: 8 }} />
        <Card>
          <ToggleRow icon="Aa" label="Larger text and pictures" value={ctx.large} onChange={ctx.setLarge} />
          <ToggleRow icon="🐢" label="Slower audio" value={ctx.slow} onChange={ctx.setSlow} />
          <ToggleRow icon="◉" label="Simple mode" value={ctx.simple} onChange={ctx.setSimple} />
          <ToggleRow icon="🔔" label="Reminder bell" note="Private reminder at your plan time." value={ctx.bell} onChange={(v) => { void ctx.setBell(v); }} />
        </Card>
      </Section>
      <Section title="Care circle">
        <Btn label="Connect to a patient" onPress={() => ctx.go('connect')} style={{ marginBottom: 8 }} />
        <Btn label="Family overview" onPress={() => ctx.go('family')} style={{ marginBottom: 8 }} />
        <Btn label="DoseShield reminder settings" onPress={() => ctx.go('reminders')} style={{ marginBottom: 8 }} />
        <Btn label="Trusted contacts" onPress={() => ctx.go('contacts')} />
      </Section>
      <Section title="Question recording">
        <Card>
          <ToggleRow icon="🎙" label="I consent to record a question" note="Stored only on this phone. You can delete it at any time." value={ctx.questionConsent} onChange={() => { void ctx.toggleQuestionConsent(); }} />
          <Row>
            {[1, 7, 30].map((n) => <TouchableOpacity key={n} accessibilityRole="button" accessibilityLabel={`Delete after ${n} days`} onPress={() => { void ctx.setQuestionDays(n); }}
              style={[sx.chip, ctx.questionDays === n && { backgroundColor: C.ink, borderColor: C.ink }]}><Text style={[sx.chipTxt, ctx.questionDays === n && { color: '#fff' }]}>{n} day{n > 1 ? 's' : ''}</Text></TouchableOpacity>)}
          </Row>
          {ctx.questionConsent ? <Btn label={ctx.recording ? 'Finish recording' : 'Record question'} variant={ctx.recording ? 'danger' : 'primary'} onPress={() => { void ctx.toggleQuestionRecording(); }} /> : null}
          {ctx.questionPath ? <Row>
            <Btn label="▶ Replay" style={{ flex: 1 }} onPress={() => ctx.playFile(ctx.questionPath)} />
            <Btn label="Delete" style={{ flex: 1 }} onPress={() => { RNFS.unlink(ctx.questionPath).catch(() => undefined); ctx.setMessage('Recording deleted'); }} />
          </Row> : null}
        </Card>
      </Section>
      <Section title="Signed care plan">
        <Card>
          <Row between><Text style={sx.rowTitle}>{ctx.installed ? `Revision ${ctx.installed.plan.revision} installed` : 'No signed plan installed'}</Text><Pill text={ctx.installed ? ctx.installed.plan.status : 'empty'} tone={ctx.installed ? 'ok' : 'plain'} /></Row>
          <Note text="A signed .dose file works offline for the pack, amount, time and voice guide." />
          <Btn label="Import signed care plan" variant="primary" onPress={() => { void ctx.importPlan(); }} />
        </Card>
      </Section>
      <Section title="Account">
        <Card>
          <Text style={sx.rowTitle}>{ctx.user?.name || 'Patient'}</Text>
          <Text style={sx.tiny}>{ctx.user?.email ?? 'Not signed in'}</Text>
          {ctx.token ? <Btn label="My profile" onPress={() => ctx.go('profile')} /> : <Btn label="Continue with Google" variant="primary" onPress={() => { void ctx.signIn(); }} />}
          <Btn label={t(ctx.lang, 'help')} variant="ghost" onPress={() => ctx.go('help')} />
          {ctx.token ? <Btn label="Sign out" variant="ghost" onPress={() => { void ctx.signOut(); }} /> : null}
        </Card>
      </Section>
    </Screen>
  );
}

const sx = StyleSheet.create({
  hero: { backgroundColor: C.dark, borderRadius: 24, padding: 20, gap: 12 },
  heroKicker: { fontSize: 11, letterSpacing: 0.8, fontWeight: '700', color: C.lime, textTransform: 'uppercase' },
  heroCount: { fontSize: 24, lineHeight: 30, fontWeight: '700', color: C.white, marginTop: 4, letterSpacing: -0.2 },
  heroRing: { width: 58, height: 58, borderRadius: 29, borderWidth: 4, borderColor: C.lime, alignItems: 'center', justifyContent: 'center' },
  heroRingTxt: { fontSize: 15, fontWeight: '700', color: C.lime },
  heroNote: { fontSize: 13, lineHeight: 19, color: '#C7D3CC', marginTop: 2 },
  nextBox: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  nextName: { fontSize: 20, lineHeight: 26, fontWeight: '700', color: C.white, marginTop: 2 },
  takeBtn: { minHeight: 48, borderRadius: 14, backgroundColor: C.lime, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  takeBtnTxt: { color: C.ink, fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)' },
  heroTime: { fontSize: 13, fontWeight: '700', color: C.white, width: 70 },
  heroMed: { flex: 1, fontSize: 14, color: C.white },
  heroLink: { flex: 1, minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  heroLinkTxt: { color: C.white, fontSize: 15, fontWeight: '600' },
  kicker: { fontSize: 11, letterSpacing: 0.8, fontWeight: '700', color: C.muted, textTransform: 'uppercase' },
  body: { fontSize: 14, color: C.ink, lineHeight: 21 },
  tiny: { fontSize: 12, color: C.muted, lineHeight: 17 },
  time: { fontSize: 15, fontWeight: '800', color: C.ink },
  bigCount: { fontSize: 40, fontFamily: serif, fontWeight: '700', color: C.ink, lineHeight: 44 },
  bigName: { fontSize: 25, fontFamily: serif, fontWeight: '700', color: C.ink, lineHeight: 30 },
  rowTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  iconBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.line, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  ring: { width: 74, height: 74, borderRadius: 37, borderWidth: 5, borderColor: C.green, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card },
  ringTxt: { fontSize: 17, fontWeight: '800', color: C.green },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#c9d9ce' },
  statusTime: { fontSize: 13, fontWeight: '800', color: C.ink, width: 64 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.line },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '48%', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 14, gap: 6, minHeight: 84, justifyContent: 'center' },
  tileIcon: { fontSize: 20, color: C.green },
  tileTxt: { fontSize: 13, fontWeight: '700', color: C.ink },
  tileBig: { width: '48%', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 16, gap: 10, minHeight: 110, justifyContent: 'space-between' },
  tileIconWrap: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  dateChip: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  dateDay: { fontSize: 10, fontWeight: '800', color: C.muted, textTransform: 'uppercase' },
  dateNum: { fontSize: 18, fontWeight: '800', color: C.ink },
  railDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.gold, marginTop: 6 },
  chip: { borderWidth: 1, borderColor: C.line, backgroundColor: C.card, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  chipTxt: { fontSize: 13, fontWeight: '700', color: C.ink },
  medCard: { width: '48%', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 13, gap: 4 },
  capsuleMini: { flexDirection: 'row', width: 54, height: 22, borderRadius: 11, overflow: 'hidden', transform: [{ rotate: '-18deg' }], marginBottom: 8, borderWidth: 1, borderColor: C.line },
  capsuleBig: { flexDirection: 'row', width: 150, height: 56, borderRadius: 28, overflow: 'hidden', transform: [{ rotate: '-16deg' }], borderWidth: 1, borderColor: C.line },
  metaRow: { flexDirection: 'row', gap: 10, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#eee8da' },
  metaKey: { width: 118, fontSize: 12, fontWeight: '700', color: C.muted },
  metaVal: { flex: 1, fontSize: 14, color: C.ink, lineHeight: 20 },
  heatCell: { width: '100%', aspectRatio: 1, borderRadius: 10 },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  stockInput: { flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: C.white, color: C.ink, fontSize: 15 },
  wave: { backgroundColor: '#3E4B43', borderWidth: 1, borderColor: '#55645B' },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 8 },
});
