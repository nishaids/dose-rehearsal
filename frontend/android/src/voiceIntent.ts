export type Lang = 'en' | 'ta' | 'hi';

export type Intent =
  | 'next_dose'
  | 'daily_plan'
  | 'package_status'
  | 'scan'
  | 'medicines'
  | 'rehearsal'
  | 'help'
  | 'assist'
  | 'play_guide'
  | 'repeat'
  | 'slow'
  | 'stop'
  | 'unsafe_medical'
  | 'unknown';

export type IntentResult = { intent: Intent; matchedPhrase: string | null };

export function normalize(command: string) {
  return command.toLocaleLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}

const PHRASES: Record<Lang, Record<Intent, string[]>> = {
  en: {
    next_dose: ['what is my next medicine', 'what is my next dose', 'next medicine', 'next dose', 'when should i take my next medicine', 'when is my next dose', 'when should i take next', 'next scheduled dose', 'my next medicine', 'my next dose', 'next tablet'],
    daily_plan: ['read my daily plan', 'daily plan', 'read my plan', 'my daily plan', 'today plan', 'todays plan', 'read plan', 'my medicines today', 'today medicines', 'what medicines today', 'read my medicines', 'daily medicines'],
    package_status: ['package match', 'package match status', 'match status', 'does package match', 'check package', 'package status', 'verify package', 'is package correct', 'package result'],
    scan: ['scan my medicine package', 'scan package', 'scan medicine', 'open scanner', 'open scan', 'scan'],
    medicines: ['open my medicines', 'my medicines', 'open medicines', 'medicines'],
    rehearsal: ['open rehearsal', 'rehearsal', 'practice', 'open practice'],
    help: ['help me', 'open help', 'help', 'open support', 'support'],
    assist: ['patient assistance', 'assist patient', 'open assistance', 'assistance', 'assist'],
    play_guide: ['play guide', 'play audio guide', 'audio guide', 'play signed guide', 'play recorded guide', 'guide'],
    repeat: ['repeat that', 'repeat', 'say again', 'again', 'repeat last', 'repeat it'],
    slow: ['speak slowly', 'slow speech', 'slow down', 'speak slow', 'slow'],
    stop: ['stop speaking', 'stop reading', 'stop talking', 'stop playback', 'stop', 'quiet', 'silence'],
    unsafe_medical: ['change dose', 'change my dose', 'stop taking', 'stop medicine', 'stop my medicine', 'can i stop', 'should i stop', 'drug interaction', 'interactions', 'replace medicine', 'replace my medicine', 'double dose', 'skip dose', 'skip my dose', 'take two', 'increase dose', 'decrease dose', 'adjust dose', 'halve dose'],
    unknown: [],
  },
  ta: {
    next_dose: ['அடுத்த மருந்து', 'அடுத்த டோஸ்', 'அடுத்த டோஸ் என்ன', 'என் அடுத்த மருந்து', 'அடுத்த மருந்து எப்போது', 'அடுத்த மாத்திரை'],
    daily_plan: ['தினசரி திட்டம்', 'தினசரி மருந்து', 'திட்டத்தை படி', 'என் திட்டம்', 'இன்றைய திட்டம்', 'இன்றைய மருந்து'],
    package_status: ['பாக்கெட் பொருத்தம்', 'பாக்கெட் நிலை', 'பொருத்தமா', 'பாக்கெட் சரிபார்', 'பொருத்த நிலை'],
    scan: ['பாக்கெட்டை ஸ்கேன் செய்', 'ஸ்கேன்', 'ஸ்கேன் செய்', 'பாக்கெட் ஸ்கேன்'],
    medicines: ['மருந்துகள்', 'மருந்துகளை திற', 'என் மருந்துகள்'],
    rehearsal: ['பயிற்சி', 'பயிற்சி திற', 'அப்யாசம்'],
    help: ['உதவி', 'உதவி திற', 'உதவி வேண்டும்'],
    assist: ['நோயாளி உதவி', 'உதவி நபர்', 'உதவி செய்'],
    play_guide: ['வழிகாட்டி ஒலி', 'வழிகாட்டி', 'ஆடியோ வழிகாட்டி', 'ஒலிக்கோப்பு'],
    repeat: ['மீண்டும் சொல்', 'மீண்டும்', 'மீண்டும் படி', 'மறுபடி'],
    slow: ['மெதுவாக பேசு', 'மெதுவாக', 'மெதுவாக பேச'],
    stop: ['நிறுத்து', 'பேசுவதை நிறுத்து', 'நிறுத்தவும்', 'அமைதி'],
    unsafe_medical: ['டோஸ் மாற்று', 'மருந்தை நிறுத்து', 'இரட்டை டோஸ்', 'டோஸ் தவிர்', 'மாற்று மருந்து', 'மருந்து மாற்று', 'ஊடாடல்', 'மருந்து நிறுத்து'],
    unknown: [],
  },
  hi: {
    next_dose: ['मेरी अगली दवा', 'अगली खुराक', 'अगली दवा', 'अगली दवा कब', 'अगली खुराक कब', 'अगली गोली'],
    daily_plan: ['दैनिक योजना', 'मेरी योजना', 'योजना पढ़ें', 'आज की योजना', 'आज की दवाइयाँ', 'आज की दवा'],
    package_status: ['पैकेट मिलान', 'पैकेट स्थिति', 'पैकेट मेल खाता', 'पैकेट जाँच', 'मिलान स्थिति'],
    scan: ['पैकेट स्कैन करें', 'स्कैन', 'स्कैन करें', 'पैकेट स्कैन'],
    medicines: ['मेरी दवाइयाँ', 'दवाइयाँ', 'दवाइयाँ खोलें'],
    rehearsal: ['अभ्यास', 'रिहर्सल', 'अभ्यास खोलें'],
    help: ['मदद', 'मदद चाहिए', 'मदद खोलें'],
    assist: ['रोगी सहायता', 'सहायता', 'सहायता खोलें'],
    play_guide: ['गाइड चलाएँ', 'गाइड', 'ऑडियो गाइड', 'रिकॉर्डेड गाइड'],
    repeat: ['फिर से बोलें', 'दोहराएँ', 'फिर से', 'फिर से पढ़ें'],
    slow: ['धीरे बोलें', 'धीरे', 'धीरे बोलो'],
    stop: ['रुकें', 'बोलना बंद करें', 'चुप', 'रुको'],
    unsafe_medical: ['खुराक बदलें', 'दवा बंद करें', 'दो खुराक', 'खुराक छोड़ें', 'दवा बदलो', 'अंतर्क्रिया', 'खुराक बढ़ाएँ', 'खुराक घटाएँ'],
    unknown: [],
  },
};

const PRIORITY: Intent[] = [
  'unsafe_medical', 'stop', 'repeat', 'slow', 'next_dose', 'daily_plan',
  'package_status', 'scan', 'medicines', 'rehearsal', 'help', 'assist', 'play_guide',
];

// Normalize phrase lists once.
const NORMALIZED: Record<Lang, Record<Intent, string[]>> = {} as any;
for (const lang of ['en', 'ta', 'hi'] as Lang[]) {
  NORMALIZED[lang] = {} as any;
  for (const intent of Object.keys(PHRASES[lang]) as Intent[]) {
    NORMALIZED[lang][intent] = PHRASES[lang][intent].map(normalize).filter(Boolean);
  }
}

export function matchIntent(lang: Lang, transcript: string): IntentResult {
  const text = normalize(transcript);
  if (!text) return { intent: 'unknown', matchedPhrase: null };
  type Candidate = { intent: Intent; phrase: string; length: number; priority: number };
  const candidates: Candidate[] = [];
  for (const intent of PRIORITY) {
    for (const phrase of NORMALIZED[lang][intent]) {
      if (text.includes(phrase)) {
        candidates.push({ intent, phrase, length: phrase.length, priority: PRIORITY.indexOf(intent) });
      }
    }
  }
  if (candidates.length === 0) return { intent: 'unknown', matchedPhrase: null };
  candidates.sort((a, b) => b.length - a.length || a.priority - b.priority);
  return { intent: candidates[0].intent, matchedPhrase: candidates[0].phrase };
}

export const INTENTS: Intent[] = PRIORITY.slice();
export const SAFE_INTENTS: Intent[] = PRIORITY.filter((i) => i !== 'unsafe_medical');
