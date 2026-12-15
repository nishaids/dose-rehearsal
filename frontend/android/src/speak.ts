import * as Speech from 'expo-speech';
import type { Lang } from './i18n';
import { doseLabel, type Med } from './api';

export const locales: Record<Lang, string> = { en: 'en-IN', ta: 'ta-IN', hi: 'hi-IN' };

export async function stopSpeaking() {
  try { await Speech.stop(); } catch { /* device speech is optional */ }
}

export function speak(text: string, lang: Lang, rate = 0.85) {
  void stopSpeaking().then(() => {
    try { Speech.speak(text, { language: locales[lang], rate }); }
    catch { /* device speech is optional */ }
  });
}

export const scanSpeech: Record<Lang, { green: string; red: string; amber: string }> = {
  en: {
    green: 'Package match. Confirm the amount you took.',
    red: 'This package does not match your plan. Do not take it.',
    amber: 'Needs a check. Show the package again or ask your pharmacist.',
  },
  ta: {
    green: 'பொருத்தம். எடுத்த மாத்திரைகளை உறுதி செய்யுங்கள்.',
    red: 'இந்த பாக்கெட் உங்கள் திட்டத்துடன் பொருந்தவில்லை. சாப்பிட வேண்டாம்.',
    amber: 'சரிபார்ப்பு தேவை. பாக்கெட்டை மீண்டும் காட்டுங்கள் அல்லது மருந்தாளரிடம் கேளுங்கள்.',
  },
  hi: {
    green: 'पैकेट मेल खाता है। ली गई मात्रा की पुष्टि करें।',
    red: 'यह पैकेट आपकी योजना से मेल नहीं खाता। इसे न लें।',
    amber: 'जाँच जरूरी है। पैकेट फिर से दिखाएँ या फार्मासिस्ट से पूछें।',
  },
};

export function verdictSpeech(verdict: 'green' | 'red' | 'amber', lang: Lang) {
  return scanSpeech[lang][verdict];
}

export function doseSpeech(med: Med, lang: Lang) {
  const amount = doseLabel(med) || 'as written';
  const name = med.medicine_name_as_written ?? '';
  if (lang === 'ta') return `${name}. ${amount}. திட்டத்தை பார்த்து எடுங்கள்.`;
  if (lang === 'hi') return `${name}. ${amount}. योजना देखकर लें।`;
  return `${name}. Take ${amount}. Check the pack, then confirm.`;
}
