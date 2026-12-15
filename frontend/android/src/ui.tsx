import React from 'react';
import { ScrollView, StyleSheet, Text as RNText, TextInput, TouchableOpacity, View, type KeyboardTypeOptions, type StyleProp, type ViewStyle } from 'react-native';
import { access, C, font, fontForWeight } from './theme';

export function Text(props: React.ComponentProps<typeof RNText>) {
  const flat: any = StyleSheet.flatten(props.style) ?? {};
  const base = typeof flat.fontSize === 'number' ? flat.fontSize : 14;
  const extra: { fontSize: number; lineHeight?: number; fontFamily?: string } = { fontSize: Math.round(base * access.scale) };
  if (typeof flat.lineHeight === 'number') extra.lineHeight = Math.round(flat.lineHeight * access.scale);
  if (!flat.fontFamily) extra.fontFamily = fontForWeight(flat.fontWeight);
  return <RNText {...props} style={[props.style, extra]} />;
}

export function Screen({ kicker, title, subtitle, children, onBack, right, dark }: {
  kicker?: string; title: string; subtitle?: string; children?: React.ReactNode; onBack?: () => void; right?: React.ReactNode; dark?: boolean;
}) {
  return (
    <View style={[st.screen, dark && { backgroundColor: C.dark }]}>
      <View style={st.header}>
        {onBack ? (
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} style={[st.backBtn, dark && st.backBtnDark]}>
            <Text style={[st.backTxt, dark && { color: C.white }]}>‹</Text>
          </TouchableOpacity>
        ) : null}
        <View style={{ flex: 1 }}>
          {kicker ? <Text style={[st.kicker, dark && { color: C.lime }]}>{kicker}</Text> : null}
          <Text style={[st.title, dark && { color: C.white }]}>{title}</Text>
        </View>
        {right ?? null}
      </View>
      {subtitle ? <Text style={[st.sub, dark && { color: '#C7D3CC' }]}>{subtitle}</Text> : null}
      <ScrollView contentContainerStyle={st.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </View>
  );
}

export function Card({ children, tone, style }: { children?: React.ReactNode; tone?: 'plain' | 'green' | 'gold' | 'rose' | 'dark'; style?: StyleProp<ViewStyle> }) {
  const bg = tone === 'green' ? C.greenSoft : tone === 'gold' ? C.goldSoft : tone === 'rose' ? C.roseSoft : tone === 'dark' ? C.dark : C.card;
  const border = tone === 'green' ? C.greenSoft : tone === 'gold' ? C.goldSoft : tone === 'rose' ? C.roseSoft : tone === 'dark' ? C.dark : C.line;
  return <View style={[st.card, { backgroundColor: bg, borderColor: border }, style]}>{children}</View>;
}

export function Btn({ label, sub, icon, onPress, variant = 'soft', disabled, style }: {
  label: string; sub?: string; icon?: string; onPress?: () => void; variant?: 'soft' | 'primary' | 'dark' | 'ghost' | 'danger'; disabled?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const fill = variant === 'primary' || variant === 'dark' || variant === 'danger';
  const fg = variant === 'primary' ? C.ink : '#FFFFFF';
  return (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}
      style={[st.btn, variant === 'primary' && { backgroundColor: C.lime, borderColor: C.lime },
        variant === 'dark' && { backgroundColor: C.dark, borderColor: C.dark },
        variant === 'danger' && { backgroundColor: C.alert, borderColor: C.alert },
        variant === 'ghost' && { backgroundColor: 'transparent', borderColor: 'transparent' },
        disabled && { opacity: 0.45 }, style]}>
      {icon ? <Text style={[st.btnIcon, fill && { color: fg }]}>{icon}</Text> : null}
      <View style={{ alignItems: 'center', flexShrink: 1 }}>
        <Text style={[st.btnTxt, fill && { color: fg }]}>{label}</Text>
        {sub ? <Text style={[st.btnSub, fill && { color: variant === 'primary' ? C.ink2 : '#E4EDE7' }]}>{sub}</Text> : null}
      </View>
    </TouchableOpacity>
  );
}

export function Pill({ text, tone = 'plain' }: { text: string; tone?: 'plain' | 'ok' | 'warn' | 'bad' | 'info' }) {
  const map = {
    plain: [C.paper, C.muted],
    ok: [C.greenSoft, C.onGreenSoft],
    warn: [C.amberSoft, C.amber],
    bad: [C.roseSoft, C.onRoseSoft],
    info: [C.lilac, C.onGoldSoft],
  } as const;
  const [bg, fg] = map[tone];
  return <View style={[st.pill, { backgroundColor: bg }]}><Text style={[st.pillTxt, { color: fg }]}>{text}</Text></View>;
}

export function Row({ children, style, between }: { children?: React.ReactNode; style?: StyleProp<ViewStyle>; between?: boolean }) {
  return <View style={[st.row, between && { justifyContent: 'space-between' }, style]}>{children}</View>;
}

export function Section({ title, right, children }: { title: string; right?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <View style={{ marginTop: 18 }}>
      <Row between style={{ marginBottom: 8 }}><Text style={st.h2}>{title}</Text>{right}</Row>
      {children}
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, keyboardType, multiline, secure }: {
  label: string; value: string; onChangeText: (v: string) => void; placeholder?: string; keyboardType?: KeyboardTypeOptions; multiline?: boolean; secure?: boolean;
}) {
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={st.label}>{label}</Text>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#8C978F"
        keyboardType={keyboardType} multiline={multiline} secureTextEntry={secure}
        style={[st.input, multiline && { minHeight: 86, textAlignVertical: 'top' }]} />
    </View>
  );
}

export function ToggleRow({ label, note, value, onChange, icon }: { label: string; note?: string; value: boolean; onChange: (v: boolean) => void; icon?: string }) {
  return (
    <TouchableOpacity accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }} onPress={() => onChange(!value)} style={st.toggleRow}>
      {icon ? <View style={st.toggleIconWrap}><Text style={st.toggleIcon}>{icon}</Text></View> : null}
      <View style={{ flex: 1 }}>
        <Text style={st.toggleLabel}>{label}</Text>
        {note ? <Text style={st.note}>{note}</Text> : null}
      </View>
      <View style={[st.track, value && { backgroundColor: C.lime }]}>
        <View style={[st.thumb, value && { alignSelf: 'flex-end' }]} />
      </View>
    </TouchableOpacity>
  );
}

export function Bar({ value, total, tone = C.green }: { value: number; total: number; tone?: string }) {
  const pct = total > 0 ? Math.max(0, Math.min(100, (value / total) * 100)) : 0;
  return <View style={st.barTrack}><View style={[st.barFill, { width: `${pct}%` as unknown as number, backgroundColor: tone }]} /></View>;
}

export function Empty({ title, body, icon }: { title: string; body?: string; icon?: string }) {
  return (
    <View style={st.empty}>
      {icon ? <View style={st.emptyIcon}><Text style={{ fontSize: 24, color: C.green }}>{icon}</Text></View> : null}
      <Text style={st.emptyTitle}>{title}</Text>
      {body ? <Text style={st.note}>{body}</Text> : null}
    </View>
  );
}

export function Note({ text }: { text: string }) {
  return <Text style={st.note}>{text}</Text>;
}

export const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.paper },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card },
  backBtnDark: { backgroundColor: 'rgba(255,255,255,0.10)', borderColor: 'rgba(255,255,255,0.18)' },
  backTxt: { fontSize: 28, color: C.ink, fontWeight: '600', marginTop: -4, fontFamily: font.semibold },
  kicker: { fontSize: 11, letterSpacing: 0.8, fontWeight: '700', color: C.green, textTransform: 'uppercase', fontFamily: font.bold },
  title: { fontSize: 24, fontWeight: '700', color: C.ink, lineHeight: 30, letterSpacing: -0.25, fontFamily: font.bold },
  sub: { fontSize: 14, color: C.muted, lineHeight: 20, paddingHorizontal: 20, marginTop: 6, fontFamily: font.regular },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40, gap: 12 },
  card: { borderRadius: 20, padding: 18, borderWidth: 1, borderColor: C.line, gap: 8, shadowColor: '#202923', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 1 },
  h2: { fontSize: 17, fontWeight: '700', color: C.ink, fontFamily: font.bold },
  h3: { fontSize: 15, fontWeight: '700', color: C.ink, fontFamily: font.bold },
  body: { fontSize: 15, color: C.ink, lineHeight: 22, fontFamily: font.regular },
  note: { fontSize: 13, color: C.muted, lineHeight: 19, fontFamily: font.regular },
  label: { fontSize: 12, fontWeight: '600', color: C.ink2, marginBottom: 6, letterSpacing: 0.4, textTransform: 'uppercase', fontFamily: font.semibold },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: C.white, color: C.ink, fontSize: 15, fontFamily: font.medium },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  btn: { minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  btnIcon: { fontSize: 18, color: C.ink, fontFamily: font.semibold },
  btnTxt: { fontSize: 15, fontWeight: '700', color: C.ink, textAlign: 'center', fontFamily: font.bold },
  btnSub: { fontSize: 11, color: C.muted, marginTop: 1, textAlign: 'center', fontFamily: font.regular },
  pill: { borderRadius: 9999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  pillTxt: { fontSize: 11, fontWeight: '600', fontFamily: font.semibold },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, minHeight: 48 },
  toggleIconWrap: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  toggleIcon: { fontSize: 17, color: C.onGreenSoft, fontFamily: font.semibold },
  toggleLabel: { fontSize: 15, fontWeight: '600', color: C.ink, fontFamily: font.semibold },
  track: { width: 50, height: 28, borderRadius: 14, backgroundColor: '#CDD5CF', padding: 3, justifyContent: 'center' },
  thumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF', alignSelf: 'flex-start' },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: C.surfaceHigh, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  empty: { alignItems: 'center', padding: 22, borderWidth: 1, borderStyle: 'dashed', borderColor: C.line, borderRadius: 20, backgroundColor: C.surfaceLow },
  emptyIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: C.ink, marginBottom: 4, textAlign: 'center', fontFamily: font.bold },
});
