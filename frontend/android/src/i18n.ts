export type Lang = 'en' | 'ta' | 'hi';
export const LANGS: { id: Lang; label: string; glyph: string; sub: string }[] = [
  { id: 'en', label: 'English', glyph: 'Aa', sub: 'Read and listen in English' },
  { id: 'ta', label: 'தமிழ்', glyph: 'அ', sub: 'தமிழில் படித்து கேளுங்கள்' },
  { id: 'hi', label: 'हिंदी', glyph: 'अ', sub: 'हिंदी में पढ़ें और सुनें' },
];

const strings: Record<string, Partial<Record<Lang, string>>> = {
  tagline: { ta: 'உங்கள் மருந்து, நம்பிக்கையாகும் வரை பயிற்சி.', hi: 'आपकी दवा, भरोसे तक अभ्यास।' },
  start: { ta: 'தொடங்கு', hi: 'शुरू करें' },
  continue: { ta: 'தொடரவும்', hi: 'जारी रखें' },
  skip: { ta: 'தவிர்', hi: 'छोड़ें' },
  home: { ta: 'முகப்பு', hi: 'होम' },
  plan: { ta: 'திட்டம்', hi: 'योजना' },
  medicines: { ta: 'மருந்துகள்', hi: 'दवाइयाँ' },
  take: { ta: 'இப்போது', hi: 'अब लें' },
  more: { ta: 'மேலும்', hi: 'और' },
  family: { ta: 'குடும்பம்', hi: 'परिवार' },
  help: { ta: 'உதவி', hi: 'मदद' },
  settings: { ta: 'அமைப்புகள்', hi: 'सेटिंग्स' },
  good_morning: { ta: 'காலை வணக்கம்', hi: 'सुप्रभात' },
  next_dose: { ta: 'அடுத்த டோஸ்', hi: 'अगली खुराक' },
  all_done: { ta: 'இன்றைய டோஸ் முடிந்தது', hi: 'आज की खुराक पूरी' },
  progress: { ta: 'இன்றைய முன்னேற்றம்', hi: 'आज की प्रगति' },
  add_prescription: { ta: 'சீட்டு சேர்', hi: 'पर्चा जोड़ें' },
  rehearsal: { ta: 'பயிற்சி', hi: 'अभ्यास' },
  history: { ta: 'வரலாறு', hi: 'इतिहास' },
  voice: { ta: 'குரல் துணை', hi: 'आवाज़ साथी' },
  profile: { ta: 'சுயவிவரம்', hi: 'प्रोफ़ाइल' },
};

export function t(lang: Lang, key: string): string {
  const found = strings[key]?.[lang];
  return found ?? key;
}
