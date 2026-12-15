// Dose Rehearsal design tokens (Stitch "premium medical app" design system).
// Legacy token names stay for screens that use them.
export const C = {
  ink: '#202923',        // on-surface ink
  ink2: '#303A34',       // charcoal
  muted: '#657168',      // on-surface-variant
  paper: '#F3F4F3',      // surface
  card: '#FFFFFF',       // surface-container-lowest
  line: '#DAE5DC',       // outline-variant
  green: '#5E9010',      // readable lime ink for text and icons
  lime: '#89CF13',       // primary action fill (always with dark ink text)
  greenSoft: '#EAF7D3',  // primary-container (pale lime)
  onGreenSoft: '#203600',
  gold: '#6F38D9',       // tertiary violet accent
  violet: '#8956F4',
  goldSoft: '#F6EDFF',   // tertiary-container
  onGoldSoft: '#24005B',
  rose: '#C92A48',       // readable alert ink
  alert: '#EF4766',      // alert-red fill
  roseSoft: '#FFEDEA',   // alert-container
  onRoseSoft: '#690005',
  amber: '#8A5A00',
  amberSoft: '#FEF1D6',
  dark: '#303A34',       // charcoal hero panels
  lilac: '#F6EDFF',
  white: '#FFFFFF',
  outline: '#88948C',
  surfaceHigh: '#E1E3E2',
  surfaceLow: '#FBFCFB',
  sage: '#89948B',
};

export const font = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

export const fontForWeight = (weight?: string | number) => {
  const numeric = typeof weight === 'number' ? weight : Number(weight);
  if (numeric >= 800) return font.extrabold;
  if (numeric >= 700) return font.bold;
  if (numeric >= 600) return font.semibold;
  if (numeric >= 500) return font.medium;
  return font.regular;
};

export const serif = font.bold;

export const radius = { sm: 8, md: 12, lg: 14, xl: 16, xxl: 20, xxxl: 24, full: 9999 };

export const access = { scale: 1 };
export const setTextScale = (value: number) => { access.scale = value; };
