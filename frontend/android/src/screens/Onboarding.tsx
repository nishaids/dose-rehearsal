import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { C, serif } from '../theme';
import { t, LANGS } from '../i18n';
import { Btn, Card, Field, Note, Pill, Screen, Section, Text, ToggleRow } from '../ui';
import type { Ctx } from '../ctx';

export function Welcome({ ctx }: { ctx: Ctx }) {
  const next = () => ctx.go(ctx.token ? 'home' : 'start');
  return (
    <View style={sx.hero}>
      <View style={{ alignItems: 'center', gap: 8, paddingTop: 12 }}>
        <View style={sx.demoPill}><Text style={sx.demoTxt}>FICTIONAL DEMO</Text></View>
        <Text style={sx.brand}>Dose{'\n'}Rehearsal</Text>
        <Text style={sx.tagline}>Scan. Understand. Protect.</Text>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={sx.capsuleCard}>
          <View style={sx.capsule}>
            <View style={sx.capLeft} />
            <View style={sx.capRight} />
          </View>
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Text style={sx.heroSub}>Remember the right pack, the right amount and the right time. Practise before you take it at home.</Text>
        <Btn label={ctx.token ? t(ctx.lang, 'continue').toUpperCase() : t(ctx.lang, 'start').toUpperCase()} icon="→" variant="primary" onPress={next} />
        {!ctx.token ? <Btn label="I already signed in before" variant="ghost" onPress={() => ctx.go('profile')} /> : null}
        <Text style={sx.fine}>Fictional training case · Not medical advice</Text>
      </View>
    </View>
  );
}

const steps: [string, string, string][] = [
  ['01', 'Scan', 'Show the medicine package to your phone. The app checks it against your plan.'],
  ['02', 'Understand', 'See the pack, the tablet count, the time of day and the food rule in one place.'],
  ['03', 'Protect', 'Practise the choice first. Confirm the dose only when the package matches.'],
];

export function GetStarted({ ctx }: { ctx: Ctx }) {
  return (
    <Screen kicker="02 / 44 · PATIENT EXPERIENCE · GET STARTED" title="Three simple steps" onBack={ctx.back} subtitle="Dose Rehearsal helps you learn your medicine before you take it.">
      {steps.map(([n, title, body]) => (
        <Card key={n}>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <View style={sx.stepBadge}><Text style={sx.stepNum}>{n}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 19, fontFamily: serif, fontWeight: '700', color: C.ink }}>{title}</Text>
              <Text style={{ fontSize: 14, color: C.muted, lineHeight: 20, marginTop: 3 }}>{body}</Text>
            </View>
          </View>
        </Card>
      ))}
      <Btn label={t(ctx.lang, 'continue')} icon="→" variant="primary" onPress={() => ctx.go('language')} />
      <Btn label={t(ctx.lang, 'skip')} variant="ghost" onPress={() => ctx.go('access')} />
      <Note text="You can change every step later. Use only fictional data in this training case." />
    </Screen>
  );
}

export function LanguageScreen({ ctx }: { ctx: Ctx }) {
  return (
    <Screen kicker="03 / 44 · PATIENT EXPERIENCE · LANGUAGE" title="Choose your language" onBack={ctx.back} subtitle="Tap a language. You can change it again in Settings.">
      {LANGS.map((item, index) => {
        const selected = ctx.lang === item.id;
        return (
          <TouchableOpacity key={item.id} accessibilityRole="button" accessibilityLabel={item.label} accessibilityState={{ selected }}
            onPress={() => ctx.setLang(item.id)}
            style={[sx.langCard, { marginLeft: index * 18 }, selected && { borderColor: C.green, backgroundColor: C.greenSoft }]}>
            <Text style={[sx.langGlyph, selected && { color: C.green }]}>{item.glyph}</Text>
            <View style={{ flex: 1 }}>
              <Text style={sx.langName}>{item.label}</Text>
              <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{item.sub}</Text>
            </View>
            {selected ? <Pill text="Selected" tone="ok" /> : null}
          </TouchableOpacity>
        );
      })}
      <Btn label={t(ctx.lang, 'continue')} icon="→" variant="primary" onPress={() => ctx.go('access')} />
      <Note text="Recorded voice guides are in Tamil and English. Screen labels follow your choice." />
    </Screen>
  );
}

export function AccessScreen({ ctx }: { ctx: Ctx }) {
  return (
    <Screen kicker="04 / 44 · PATIENT EXPERIENCE · ACCESSIBILITY" title="Make it easy for you" onBack={ctx.back} subtitle="Set the screen and sound to suit your eyes and ears.">
      <Card tone="plain">
        <Text style={{ fontSize: 13, color: C.muted, fontWeight: '700', letterSpacing: 1 }}>TEXT SAMPLE</Text>
        <Text style={{ fontSize: ctx.large ? 34 : 26, fontFamily: serif, fontWeight: '700', color: C.ink }}>Aa · ஒரு மாத்திரை</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 34 }}>
          {[10, 20, 30, 18, 26, 14, 22, 8].map((h, i) => <View key={i} style={{ width: 6, height: h, borderRadius: 3, backgroundColor: C.green, opacity: 1 - i * 0.08 }} />)}
        </View>
        <Text style={{ fontSize: 13, color: C.muted }}>Sound waves · {ctx.slow ? 'slow speech is on' : 'normal speed'}</Text>
      </Card>
      <Card>
        <ToggleRow icon="Aa" label="Larger text and pictures" note="Bigger labels and medicine photos." value={ctx.large} onChange={ctx.setLarge} />
        <ToggleRow icon="🐢" label="Slower audio" note="Plays the guide at 80% speed." value={ctx.slow} onChange={ctx.setSlow} />
        <ToggleRow icon="◉" label="Simple mode" note="Fewer details on each screen." value={ctx.simple} onChange={ctx.setSimple} />
        <ToggleRow icon="🔔" label="Reminder bell" note="A private reminder at your plan time." value={ctx.bell} onChange={(v) => { void ctx.setBell(v); }} />
      </Card>
      <Btn label={t(ctx.lang, 'continue')} icon="→" variant="primary" onPress={() => ctx.go('profile')} />
      <Btn label={t(ctx.lang, 'skip')} variant="ghost" onPress={() => ctx.go('profile')} />
    </Screen>
  );
}

export function ProfileScreen({ ctx }: { ctx: Ctx }) {
  const name = ctx.user?.name || '';
  const monogram = (name || ctx.user?.email || 'D').trim().charAt(0).toUpperCase();
  return (
    <Screen kicker="05 / 44 · PATIENT EXPERIENCE · PROFILE" title="Your identity card" onBack={ctx.back} subtitle="Your Google account keeps your plans and dose history private.">
      <Card tone="green">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={sx.monogram}><Text style={sx.monogramTxt}>{monogram}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 19, fontFamily: serif, fontWeight: '700', color: C.ink }}>{ctx.token ? (name || 'Patient') : 'Not signed in'}</Text>
            <Text style={{ fontSize: 13, color: C.ink2 }}>{ctx.user?.email ?? 'Sign in with Google to continue'}</Text>
            {ctx.token ? <View style={{ marginTop: 6 }}><Pill text="Google account · signed in" tone="ok" /></View> : null}
          </View>
        </View>
      </Card>
      {!ctx.token ? (
        <Card>
          <Section title="Sign in">
            <Note text="Use your Google account. First sign-in creates your patient account on the clinic server." />
            <Btn label={ctx.authBusy ? 'Signing in…' : 'Continue with Google'} icon="G" variant="primary" disabled={ctx.authBusy} onPress={() => { if (!ctx.authBusy) void ctx.signIn(); }} />
          </Section>
        </Card>
      ) : (
        <>
          <Card>
            <Section title="About you">
              <Field label="Age" value={ctx.profileAge} onChangeText={ctx.setProfileAge} placeholder="For example, 58" keyboardType="number-pad" />
              <Field label="Phone for care calls" value={ctx.profilePhone} onChangeText={ctx.setProfilePhone} placeholder="For example, +91…" keyboardType="phone-pad" />
              <Note text="Saved on this phone only. Your clinic can ask for it during a care call." />
            </Section>
          </Card>
          <Btn label="Go to my home" icon="→" variant="primary" onPress={() => ctx.go('home')} />
          <Btn label="Sign out" variant="ghost" onPress={() => { void ctx.signOut(); }} />
        </>
      )}
    </Screen>
  );
}

const sx = StyleSheet.create({
  hero: { flex: 1, backgroundColor: C.paper, paddingHorizontal: 20, paddingTop: 28, paddingBottom: 24, gap: 12 },
  demoPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 9999, backgroundColor: C.greenSoft },
  demoTxt: { color: C.onGreenSoft, fontSize: 12, fontWeight: '600', letterSpacing: 0.5, fontFamily: 'PlusJakartaSans_600SemiBold' },
  capsuleCard: { width: 240, height: 240, borderRadius: 24, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', shadowColor: '#202923', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 2 },
  capsule: { flexDirection: 'row', width: 132, height: 66, borderRadius: 33, overflow: 'hidden', transform: [{ rotate: '-28deg' }], borderWidth: 1, borderColor: C.line },
  capLeft: { flex: 1, backgroundColor: C.lime },
  capRight: { flex: 1, backgroundColor: C.surfaceHigh },
  brand: { color: C.ink, fontSize: 40, lineHeight: 44, letterSpacing: -0.6, fontFamily: 'PlusJakartaSans_800ExtraBold', fontWeight: '800', textAlign: 'center' },
  tagline: { color: C.muted, fontSize: 16, lineHeight: 22, fontWeight: '600', textAlign: 'center', fontFamily: 'PlusJakartaSans_600SemiBold' },
  heroSub: { color: C.muted, fontSize: 14, lineHeight: 20, textAlign: 'center', marginBottom: 4, paddingHorizontal: 6 },
  fine: { color: C.muted, fontSize: 11, textAlign: 'center', marginTop: 4, letterSpacing: 0.3 },
  stepBadge: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  stepNum: { fontSize: 15, fontWeight: '800', color: C.green, letterSpacing: 1 },
  langCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 24, padding: 18 },
  langGlyph: { fontSize: 36, fontFamily: serif, fontWeight: '700', color: C.ink, width: 60, textAlign: 'center' },
  langName: { fontSize: 20, fontFamily: serif, fontWeight: '700', color: C.ink },
  monogram: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.dark, alignItems: 'center', justifyContent: 'center' },
  monogramTxt: { color: C.lime, fontSize: 28, fontFamily: serif, fontWeight: '700' },
});
