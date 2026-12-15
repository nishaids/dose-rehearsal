import React, { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, Platform, View } from 'react-native';
import { ExpoSpeechRecognitionModule as Recognition, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { doseLabel, nextDose, type Dose } from '../api';
import type { Ctx } from '../ctx';
import { isEligible } from '../plan';
import { locales, speak, stopSpeaking, verdictSpeech } from '../speak';
import { C } from '../theme';
import { Btn, Card, Row, Screen, Text } from '../ui';
import { matchIntent, normalize, type Intent } from '../voiceIntent';

const responses = {
  en: {
    empty: 'There is no pending dose in today’s reviewed schedule.',
    upcoming: 'This is a scheduled dose. The confirmation window is closed.',
    check: 'Check the package against your plan.',
    noPlan: 'I could not find a reviewed plan. Please check the reviewed plan with your pharmacist.',
    stale: 'This plan is not active for today. Please check the reviewed plan.',
    dailyEmpty: 'No doses are scheduled today in your reviewed plan.',
    packageNone: 'No package check is recorded yet. Scan a package to check it against your plan.',
    guideUnavailable: 'The signed guide is not available. Import a signed care plan first.',
    nothingToRepeat: 'There is nothing to repeat yet.',
    unsafe: 'I cannot change or advise on your medicine. Please ask your pharmacist.',
    unknown: 'I did not understand that. Try one of the commands shown below, or use the buttons.',
    assistOpened: 'Opening patient assistance.',
    helpOpened: 'Opening help.',
    medicinesOpened: 'Opening your medicines.',
    scannerOpened: 'Opening the package scanner.',
    rehearsalOpened: 'Opening rehearsal.',
    guidePlaying: 'Playing the approved signed guide.',
    slowOn: 'Slow speech is now on.',
    stopped: 'Stopped speaking.',
    recognized: 'Recognized command',
  },
  ta: {
    empty: 'இன்றைய சரிபார்க்கப்பட்ட திட்டத்தில் நிலுவையில் உள்ள டோஸ் இல்லை.',
    upcoming: 'இது திட்டமிட்ட டோஸ். உறுதிப்படுத்தும் நேரம் இன்னும் வரவில்லை அல்லது முடிந்துவிட்டது.',
    check: 'பாக்கெட்டை உங்கள் திட்டத்துடன் சரிபார்க்கவும்.',
    noPlan: 'சரிபார்க்கப்பட்ட திட்டம் கிடைக்கவில்லை. மருந்தாளரிடம் சரிபார்க்கவும்.',
    stale: 'இந்த திட்டம் இன்று செயலில் இல்லை. சரிபார்க்கப்பட்ட திட்டத்தை பார்க்கவும்.',
    dailyEmpty: 'இன்று சரிபார்க்கப்பட்ட திட்டத்தில் டோஸ் இல்லை.',
    packageNone: 'பாக்கெட் சரிபார்ப்பு பதிவு இல்லை. பாக்கெட்டை ஸ்கேன் செய்யுங்கள்.',
    guideUnavailable: 'ஒப்புதல் பெற்ற வழிகாட்டி இல்லை. ஒப்புதல் பெற்ற திட்டத்தை இறக்குமதி செய்யுங்கள்.',
    nothingToRepeat: 'மீண்டும் சொல்ல எதுவும் இல்லை.',
    unsafe: 'மருந்தை மாற்றவோ ஆலோசிக்கவோ முடியாது. மருந்தாளரிடம் கேளுங்கள்.',
    unknown: 'புரியவில்லை. கீழே உள்ள கட்டளைகளை பயன்படுத்துங்கள் அல்லது பொத்தான்களை பயன்படுத்துங்கள்.',
    assistOpened: 'நோயாளி உதவி திறக்கப்படுகிறது.',
    helpOpened: 'உதவி திறக்கப்படுகிறது.',
    medicinesOpened: 'மருந்துகள் திறக்கப்படுகின்றன.',
    scannerOpened: 'பாக்கெட் ஸ்கேனர் திறக்கப்படுகிறது.',
    rehearsalOpened: 'பயிற்சி திறக்கப்படுகிறது.',
    guidePlaying: 'ஒப்புதல் பெற்ற வழிகாட்டி ஒலிக்கப்படுகிறது.',
    slowOn: 'மெதுவான பேச்சு இயக்கப்பட்டது.',
    stopped: 'பேசுவது நிறுத்தப்பட்டது.',
    recognized: 'அடையாளம் காணப்பட்ட கட்டளை',
  },
  hi: {
    empty: 'आज की समीक्षा की गई योजना में कोई खुराक बाकी नहीं है।',
    upcoming: 'यह निर्धारित खुराक है। पुष्टि का समय अभी खुला नहीं है।',
    check: 'पैकेट को अपनी योजना से मिलाएँ।',
    noPlan: 'समीक्षित योजना नहीं मिली। फार्मासिस्ट से जाँच कराएँ।',
    stale: 'यह योजना आज सक्रिय नहीं है। समीक्षित योजना जाँचें।',
    dailyEmpty: 'आज समीक्षित योजना में कोई खुराक नहीं है।',
    packageNone: 'पैकेट जाँच दर्ज नहीं है। पैकेट स्कैन करें।',
    guideUnavailable: 'अनुमोदित गाइड उपलब्ध नहीं है। पहले अनुमोदित योजना आयात करें।',
    nothingToRepeat: 'दोहराने के लिए कुछ नहीं है।',
    unsafe: 'मैं दवा बदल या सलाह नहीं दे सकता। कृपया फार्मासिस्ट से पूछें।',
    unknown: 'समझ नहीं आया। नीचे दिए गए आदेश या बटन इस्तेमाल करें।',
    assistOpened: 'रोगी सहायता खुल रही है।',
    helpOpened: 'मदद खुल रही है।',
    medicinesOpened: 'आपकी दवाइयाँ खुल रही हैं।',
    scannerOpened: 'पैकेट स्कैनर खुल रहा है।',
    rehearsalOpened: 'अभ्यास खुल रहा है।',
    guidePlaying: 'अनुमोदित गाइड चल रहा है।',
    slowOn: 'धीमी बोली चालू है।',
    stopped: 'बोलना रोक दिया गया।',
    recognized: 'पहचाना गया आदेश',
  },
} as const;

function normalizeLang(lang: Ctx['lang']): 'en' | 'ta' | 'hi' {
  return lang;
}

export function VoiceScreen({ ctx }: { ctx: Ctx }) {
  const [phase, setPhase] = useState<'idle' | 'starting' | 'listening'>('idle');
  const [message, setMessage] = useState('');
  const [answer, setAnswer] = useState('');
  const [lastAnswer, setLastAnswer] = useState('');
  const [transcript, setTranscript] = useState('');
  const [permissionState, setPermissionState] = useState<'unknown' | 'granted' | 'denied' | 'unsupported'>('unknown');
  const active = useRef(true);
  const recognition = useRef(false);
  const pulse = useRef(new Animated.Value(1)).current;
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  const copy = responses[ctx.lang];
  const canRecord = Platform.OS === 'android' && Number(Platform.Version) >= 33;

  const todayInZone = new Intl.DateTimeFormat('sv-SE', {
    timeZone: ctx.plan?.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format();
  const next = ctx.plan && ctx.today?.day === todayInZone ? nextDose(ctx.today.doses) : null;
  const saved = ctx.installed?.plan;
  const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format();
  const savedGuide = !!saved && isEligible(saved, localDate);

  useEffect(() => {
    active.current = true;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' && recognition.current) {
        recognition.current = false;
        try { Recognition.abort(); } catch { /* ignore */ }
        setPhase('idle');
        setMessage('Voice input stopped because the app left the foreground.');
      }
    });
    return () => {
      active.current = false;
      subscription.remove();
      if (recognition.current) { try { Recognition.abort(); } catch { /* ignore */ } }
      recognition.current = false;
      void stopSpeaking();
      if (pulseLoop.current) pulseLoop.current.stop();
    };
  }, []);

  useEffect(() => {
    if (phase === 'listening') {
      pulseLoop.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.25, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      );
      pulseLoop.current.start();
    } else {
      if (pulseLoop.current) pulseLoop.current.stop();
      pulse.setValue(1);
    }
  }, [phase, pulse]);

  function describe(dose: Dose | null) {
    if (!dose) return copy.empty;
    const time = new Intl.DateTimeFormat(locales[ctx.lang], {
      hour: 'numeric', minute: '2-digit', timeZone: ctx.plan?.timezone,
    }).format(dose.due * 1000);
    const guidance = dose.scan ? verdictSpeech(dose.scan.overall_verdict, ctx.lang) :
      Date.now() / 1000 >= dose.due && dose.can_record ? copy.check : copy.upcoming;
    return [dose.medicine.medicine_name_as_written, doseLabel(dose.medicine), time, guidance].filter(Boolean).join('. ');
  }

  function setResponse(text: string) {
    setAnswer(text);
    setLastAnswer(text);
    speak(text, ctx.lang, ctx.slow ? 0.68 : 0.85);
  }

  function readNext() {
    if (!ctx.plan) { setResponse(copy.noPlan); return; }
    if (ctx.today?.day !== todayInZone) { setResponse(copy.stale); return; }
    setResponse(describe(next));
  }

  function readDailyPlan() {
    if (!ctx.plan) { setResponse(copy.noPlan); return; }
    const doses = ctx.today?.doses ?? [];
    if (doses.length === 0) { setResponse(copy.dailyEmpty); return; }
    const parts = doses.map((dose) => {
      const time = new Intl.DateTimeFormat(locales[ctx.lang], { hour: 'numeric', minute: '2-digit', timeZone: ctx.plan?.timezone }).format(dose.due * 1000);
      return `${dose.medicine.medicine_name_as_written}, ${doseLabel(dose.medicine)}, at ${time}`;
    });
    setResponse('Your daily plan: ' + parts.join('; ') + '.');
  }

  function readPackageStatus() {
    if (!next) { setResponse(copy.empty); return; }
    if (next.scan) {
      setResponse(verdictSpeech(next.scan.overall_verdict, ctx.lang));
    } else {
      setResponse(copy.packageNone);
    }
  }

  function playGuide() {
    if (!savedGuide) { setResponse(copy.guideUnavailable); return; }
    setResponse(copy.guidePlaying);
    ctx.cue('guide.audio');
  }

  function repeatLast() {
    if (!lastAnswer) { setResponse(copy.nothingToRepeat); return; }
    speak(lastAnswer, ctx.lang, ctx.slow ? 0.68 : 0.85);
    setAnswer(lastAnswer);
  }

  function slowOn() {
    ctx.setSlow(true);
    setResponse(copy.slowOn);
  }

  function stopPlayback() {
    void stopSpeaking();
    setAnswer(copy.stopped);
  }

  function runIntent(intent: Intent) {
    switch (intent) {
      case 'next_dose': readNext(); return;
      case 'daily_plan': readDailyPlan(); return;
      case 'package_status': readPackageStatus(); return;
      case 'scan': setMessage(copy.scannerOpened); ctx.go('scan-all'); return;
      case 'medicines': setMessage(copy.medicinesOpened); ctx.go('medicines'); return;
      case 'rehearsal': setMessage(copy.rehearsalOpened); ctx.go('rehearsal'); return;
      case 'help': setMessage(copy.helpOpened); ctx.go('help'); return;
      case 'assist': setMessage(copy.assistOpened); ctx.go('assist'); return;
      case 'play_guide': playGuide(); return;
      case 'repeat': repeatLast(); return;
      case 'slow': slowOn(); return;
      case 'stop': stopPlayback(); return;
      case 'unsafe_medical': setResponse(copy.unsafe); return;
      default: setResponse(copy.unknown); return;
    }
  }

  useSpeechRecognitionEvent('start', () => {
    if (recognition.current) setPhase('listening');
  });
  useSpeechRecognitionEvent('end', () => {
    recognition.current = false;
    setPhase('idle');
  });
  useSpeechRecognitionEvent('error', ({ error }) => {
    if (!recognition.current) return;
    recognition.current = false;
    setPhase('idle');
    if (error === 'no-speech') {
      setMessage('No command heard. Try again or use the buttons.');
    } else if (error === 'not-allowed') {
      setPermissionState('denied');
      setMessage('Microphone permission is required. Use the buttons below.');
    } else {
      setMessage('Voice input is unavailable for this language on this device. Use the buttons below.');
    }
  });
  useSpeechRecognitionEvent('result', ({ isFinal, results }) => {
    if (!recognition.current || !isFinal) return;
    const text = normalize(results[0]?.transcript ?? '');
    recognition.current = false;
    setPhase('idle');
    setTranscript(text);
    if (!text) { setMessage('No command heard. Try again or use the buttons.'); return; }
    const { intent } = matchIntent(ctx.lang, text);
    runIntent(intent);
  });

  async function listen() {
    setMessage('');
    setTranscript('');
    setPhase('starting');
    try {
      if (!canRecord) {
        setPermissionState('unsupported');
        setMessage('On-device voice input needs Android 13 or newer. Use the buttons below.');
        setPhase('idle');
        return;
      }
      if (!Recognition.supportsOnDeviceRecognition()) {
        setPermissionState('unsupported');
        setMessage('On-device voice input is unavailable on this device. Use the buttons below.');
        setPhase('idle');
        return;
      }
      await stopSpeaking();
      const permission = await Recognition.requestMicrophonePermissionsAsync();
      if (!active.current) return;
      if (!permission.granted) {
        setPermissionState('denied');
        setMessage('Allow microphone access to use voice commands.');
        setPhase('idle');
        return;
      }
      setPermissionState('granted');
      recognition.current = true;
      Recognition.start({
        lang: locales[ctx.lang],
        maxAlternatives: 1,
        contextualStrings: [],
        requiresOnDeviceRecognition: true,
        continuous: false,
      });
    } catch {
      recognition.current = false;
      setPhase('idle');
      setMessage('Could not start voice input. Use the buttons below.');
    }
  }

  function cancel() {
    recognition.current = false;
    try { Recognition.abort(); } catch { /* ignore */ }
    setPhase('idle');
  }

  const commandsList = ctx.lang === 'en'
    ? ['What is my next medicine?', 'Read my daily plan.', 'Package match status.', 'Open my medicines.', 'Scan my medicine package.', 'Open rehearsal.', 'Help me.', 'Repeat that.', 'Speak slowly.', 'Stop speaking.']
    : ctx.lang === 'ta'
    ? ['அடுத்த மருந்து என்ன?', 'தினசரி திட்டத்தை படி.', 'பாக்கெட் நிலை.', 'மருந்துகளை திற.', 'பாக்கெட்டை ஸ்கேன் செய்.', 'பயிற்சி திற.', 'உதவி.', 'மீண்டும் சொல்.', 'மெதுவாக பேசு.', 'நிறுத்து.']
    : ['मेरी अगली दवा क्या है?', 'दैनिक योजना पढ़ें।', 'पैकेट स्थिति।', 'दवाइयाँ खोलें।', 'पैकेट स्कैन करें।', 'अभ्यास खोलें।', 'मदद।', 'फिर से बोलें।', 'धीरे बोलें।', 'रुकें।'];

  return (
    <Screen title="Voice companion" onBack={ctx.back} dark
      subtitle="Read the reviewed schedule aloud or use a short voice command.">
      <Card>
        <Text style={{ color: C.ink, fontWeight: '700', fontSize: 18 }}>Voice commands</Text>
        <Text style={{ color: C.muted }}>Say one of the phrases below, or use the buttons.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
          {commandsList.map((phrase) => (
            <View key={phrase} style={{ backgroundColor: C.card, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: C.line }}>
              <Text style={{ color: C.ink, fontSize: 12 }}>{phrase}</Text>
            </View>
          ))}
        </View>
        <View style={{ alignItems: 'center', marginVertical: 12 }}>
          <Animated.View style={{ transform: [{ scale: pulse }] }}>
            <Btn
              label={phase === 'starting' ? 'Starting…' : phase === 'listening' ? 'Stop listening' : 'Listen for a command'}
              variant="primary"
              disabled={phase === 'starting'}
              onPress={phase === 'listening' ? cancel : () => { void listen(); }}
              style={{ minWidth: 220, minHeight: 56, borderRadius: 28, backgroundColor: phase === 'listening' ? C.lime : undefined }}
            />
          </Animated.View>
        </View>
        {phase === 'listening' && (
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text accessibilityLiveRegion="polite" style={{ color: C.lime, fontWeight: '700' }}>Listening…</Text>
            <Text style={{ color: C.muted, fontSize: 12 }}>Speak one command. The app does not listen in the background.</Text>
          </View>
        )}
        {permissionState !== 'unknown' && (
          <Text accessibilityLiveRegion="polite" style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>
            Microphone: {permissionState === 'granted' ? 'allowed' : permissionState === 'denied' ? 'denied' : 'not supported'}
          </Text>
        )}
        {transcript ? (
          <View style={{ marginTop: 8 }}>
            <Text style={{ color: C.muted, fontSize: 12, fontWeight: '700' }}>{copy.recognized}</Text>
            <Text accessibilityLiveRegion="polite" style={{ color: C.ink }}>{transcript}</Text>
          </View>
        ) : null}
        {message ? <Text accessibilityLiveRegion="polite" style={{ color: C.muted, marginTop: 6 }}>{message}</Text> : null}
      </Card>

      <Card>
        <Text style={{ color: C.ink, fontWeight: '700', fontSize: 18 }}>Last response</Text>
        {answer ? <Text accessibilityLiveRegion="polite" style={{ color: C.ink, marginTop: 4 }}>{answer}</Text> : <Text style={{ color: C.muted }}>No response yet.</Text>}
        <Row>
          <Btn label="Repeat response" style={{ flex: 1 }} onPress={() => { if (lastAnswer) { speak(lastAnswer, ctx.lang, ctx.slow ? 0.68 : 0.85); setAnswer(lastAnswer); } else setResponse(copy.nothingToRepeat); }} />
          <Btn label="Stop speaking" style={{ flex: 1 }} onPress={() => { void stopSpeaking(); setAnswer(copy.stopped); }} />
        </Row>
        <Row>
          <Btn label="Read next dose" style={{ flex: 1 }} onPress={readNext} disabled={phase !== 'idle'} />
          <Btn label="Read daily plan" style={{ flex: 1 }} onPress={readDailyPlan} disabled={phase !== 'idle'} />
        </Row>
        <Row>
          <Btn label="Package status" style={{ flex: 1 }} onPress={readPackageStatus} disabled={phase !== 'idle'} />
          <Btn label="Play signed guide" style={{ flex: 1 }} onPress={playGuide} disabled={phase !== 'idle'} />
        </Row>
        <Row>
          <Btn label={ctx.slow ? 'Slow speech: on' : 'Slow speech: off'} style={{ flex: 1 }} onPress={() => ctx.setSlow(!ctx.slow)} />
          <Btn label="Replay guide" style={{ flex: 1 }} onPress={() => ctx.cue('guide.audio')} disabled={!savedGuide} />
        </Row>
      </Card>

      <Card>
        <Text style={{ color: C.ink, fontWeight: '700', fontSize: 18 }}>Quick actions</Text>
        <Row>
          <Btn label="Daily plan" style={{ flex: 1 }} onPress={() => ctx.go('plan')} />
          <Btn label="My medicines" style={{ flex: 1 }} onPress={() => ctx.go('medicines')} />
        </Row>
        <Row>
          <Btn label="Scan package" style={{ flex: 1 }} onPress={() => ctx.go('scan-all')} />
          <Btn label="Rehearsal" style={{ flex: 1 }} onPress={() => ctx.go('rehearsal')} />
        </Row>
        <Row>
          <Btn label="Help" style={{ flex: 1 }} onPress={() => ctx.go('help')} />
          <Btn label="Patient assist" style={{ flex: 1 }} onPress={() => ctx.go('assist')} />
        </Row>
        <Row>
          <Btn label="Stop reading" style={{ flex: 1 }} onPress={() => { void stopSpeaking(); }} />
          <Btn label="Speak slowly" style={{ flex: 1 }} onPress={slowOn} />
        </Row>
      </Card>

      <Card>
        <Text style={{ color: C.ink, fontWeight: '700', fontSize: 18 }}>Recorded guide</Text>
        {savedGuide ? <Btn label="Play signed guide" disabled={phase !== 'idle'} onPress={() => ctx.cue('guide.audio')} /> :
          <Btn label="Import a signed care plan" onPress={() => { void ctx.importPlan(); }} />}
        {savedGuide && <Btn label="Replay reminder sound" disabled={phase !== 'idle'} onPress={() => ctx.cue('reminder.wav')} />}
        <Btn label="Rehearse first" onPress={() => ctx.go('rehearsal')} />
      </Card>
    </Screen>
  );
}
