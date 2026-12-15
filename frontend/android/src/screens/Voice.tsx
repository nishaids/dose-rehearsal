import React, { useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { ExpoSpeechRecognitionModule as Recognition, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { doseLabel, nextDose, type Dose } from '../api';
import type { Ctx } from '../ctx';
import { isEligible } from '../plan';
import { locales, speak, stopSpeaking, verdictSpeech } from '../speak';
import { C } from '../theme';
import { Btn, Card, Row, Screen, Text } from '../ui';

const phrases = {
  en: { next: 'next dose', plan: 'daily plan', scan: 'scan package', help: 'open help' },
  ta: { next: 'அடுத்த டோஸ்', plan: 'தினசரி திட்டம்', scan: 'பாக்கெட்டை ஸ்கேன் செய்', help: 'உதவியை திற' },
  hi: { next: 'अगली खुराक', plan: 'दैनिक योजना', scan: 'पैकेट स्कैन करें', help: 'मदद खोलें' },
} as const;

const responses = {
  en: {
    empty: 'There is no pending dose in today’s reviewed schedule.',
    upcoming: 'This is a scheduled dose. The confirmation window is closed.',
    check: 'Check the package against your plan.',
  },
  ta: {
    empty: 'இன்றைய சரிபார்க்கப்பட்ட திட்டத்தில் நிலுவையில் உள்ள டோஸ் இல்லை.',
    upcoming: 'இது திட்டமிட்ட டோஸ். உறுதிப்படுத்தும் நேரம் இன்னும் வரவில்லை அல்லது முடிந்துவிட்டது.',
    check: 'பாக்கெட்டை உங்கள் திட்டத்துடன் சரிபார்க்கவும்.',
  },
  hi: {
    empty: 'आज की समीक्षा की गई योजना में कोई खुराक बाकी नहीं है।',
    upcoming: 'यह निर्धारित खुराक है। पुष्टि का समय अभी खुला नहीं है।',
    check: 'पैकेट को अपनी योजना से मिलाएँ।',
  },
};

function normalize(command: string) {
  return command.toLocaleLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}

export function VoiceScreen({ ctx }: { ctx: Ctx }) {
  const [phase, setPhase] = useState<'idle' | 'starting' | 'listening'>('idle');
  const [message, setMessage] = useState('');
  const [answer, setAnswer] = useState('');
  const active = useRef(false);
  const recognition = useRef(false);
  const commands = phrases[ctx.lang];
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
        Recognition.abort();
        setPhase('idle');
      }
    });
    return () => {
      active.current = false;
      subscription.remove();
      if (recognition.current) Recognition.abort();
      recognition.current = false;
      void stopSpeaking();
    };
  }, []);

  function describe(dose: Dose | null) {
    const copy = responses[ctx.lang];
    if (!dose) return copy.empty;
    const time = new Intl.DateTimeFormat(locales[ctx.lang], {
      hour: 'numeric', minute: '2-digit', timeZone: ctx.plan?.timezone,
    }).format(dose.due * 1000);
    const guidance = dose.scan ? verdictSpeech(dose.scan.overall_verdict, ctx.lang) :
      Date.now() / 1000 >= dose.due && dose.can_record ? copy.check : copy.upcoming;
    return [dose.medicine.medicine_name_as_written, doseLabel(dose.medicine), time, guidance].filter(Boolean).join('. ');
  }

  function readNext() {
    const text = describe(next);
    setAnswer(text);
    speak(text, ctx.lang, ctx.slow ? 0.68 : 0.85);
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
    setMessage(error === 'no-speech' ? 'No command heard. Try again or use the buttons.' :
      'Voice input is unavailable for this language on this device. Use the buttons below.');
  });
  useSpeechRecognitionEvent('result', ({ isFinal, results }) => {
    if (!recognition.current || !isFinal) return;
    const text = normalize(results[0]?.transcript ?? '');
    setPhase('idle');
    recognition.current = false;
    if (text === normalize(commands.next)) readNext();
    else if (text === normalize(commands.plan)) ctx.go('plan');
    else if (text === normalize(commands.scan)) ctx.go('scan-all');
    else if (text === normalize(commands.help)) ctx.go('help');
    else setMessage('Command not recognized. Try one of the phrases shown below.');
  });

  async function listen() {
    setMessage('');
    setPhase('starting');
    try {
      if (!canRecord || !Recognition.supportsOnDeviceRecognition()) {
        setMessage('On-device voice input is unavailable. You can still use the buttons below.');
        setPhase('idle');
        return;
      }
      await stopSpeaking();
      const permission = await Recognition.requestMicrophonePermissionsAsync();
      if (!active.current) return;
      if (!permission.granted) {
        setMessage('Allow microphone access to use voice commands.');
        setPhase('idle');
        return;
      }
      recognition.current = true;
      Recognition.start({
        lang: locales[ctx.lang],
        maxAlternatives: 1,
        contextualStrings: Object.values(commands),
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
    Recognition.abort();
    setPhase('idle');
  }

  return (
    <Screen title="Voice companion" onBack={ctx.back} dark
      subtitle="Read the reviewed schedule aloud or use a short voice command.">
      <Card>
        <Text style={{ color: C.ink, fontWeight: '700', fontSize: 18 }}>Voice commands</Text>
        <Text style={{ color: C.muted }}>Say “{commands.next}”, “{commands.plan}”, “{commands.scan}” or “{commands.help}”.</Text>
        <Btn label={phase === 'starting' ? 'Starting…' : phase === 'listening' ? 'Stop listening' : 'Listen for a command'}
          variant="primary" disabled={phase === 'starting'} onPress={phase === 'listening' ? cancel : () => { void listen(); }} />
        {phase === 'listening' && <Text accessibilityLiveRegion="polite">Listening…</Text>}
        {message ? <Text accessibilityLiveRegion="polite">{message}</Text> : null}
      </Card>
      <Card>
        <Btn label="Read next dose" onPress={readNext} disabled={phase !== 'idle'} />
        {answer ? <Text accessibilityLiveRegion="polite">{answer}</Text> : null}
        <Row>
          <Btn label="Daily plan" style={{ flex: 1 }} onPress={() => ctx.go('plan')} />
          <Btn label="Scan package" style={{ flex: 1 }} onPress={() => ctx.go('scan-all')} />
        </Row>
        <Btn label="Open help" onPress={() => ctx.go('help')} />
        <Btn label="Stop reading" onPress={() => { void stopSpeaking(); }} />
      </Card>
      <Card>
        <Text style={{ color: C.ink, fontWeight: '700', fontSize: 18 }}>Recorded guide</Text>
        {savedGuide ? <Btn label="Play signed guide" disabled={phase !== 'idle'} onPress={() => ctx.cue('guide.audio')} /> :
          <Btn label="Import a signed care plan" onPress={() => { void ctx.importPlan(); }} />}
        {savedGuide && <Btn label="Replay reminder sound" disabled={phase !== 'idle'} onPress={() => ctx.cue('reminder.wav')} />}
        <Btn label="Rehearse first" onPress={() => ctx.go('rehearsal')} />
        <Btn label={ctx.slow ? 'Slow speech: on' : 'Slow speech: off'} onPress={() => ctx.setSlow(!ctx.slow)} />
      </Card>
    </Screen>
  );
}
