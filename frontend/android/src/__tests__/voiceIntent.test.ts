import { matchIntent } from '../voiceIntent';

describe('voice intents - English', () => {
  it('next dose', () => {
    expect(matchIntent('en', 'What is my next medicine?').intent).toBe('next_dose');
    expect(matchIntent('en', 'when should I take my next medicine').intent).toBe('next_dose');
  });
  it('daily plan', () => {
    expect(matchIntent('en', 'Read my daily plan.').intent).toBe('daily_plan');
  });
  it('package status', () => {
    expect(matchIntent('en', 'package match status').intent).toBe('package_status');
  });
  it('scan', () => {
    expect(matchIntent('en', 'Scan my medicine package.').intent).toBe('scan');
  });
  it('medicines', () => {
    expect(matchIntent('en', 'Open my medicines.').intent).toBe('medicines');
  });
  it('rehearsal', () => {
    expect(matchIntent('en', 'Open rehearsal.').intent).toBe('rehearsal');
  });
  it('help', () => {
    expect(matchIntent('en', 'Help me.').intent).toBe('help');
  });
  it('assist', () => {
    expect(matchIntent('en', 'Open patient assistance.').intent).toBe('assist');
  });
  it('play guide', () => {
    expect(matchIntent('en', 'Play my audio guide.').intent).toBe('play_guide');
  });
  it('repeat', () => {
    expect(matchIntent('en', 'Repeat that.').intent).toBe('repeat');
  });
  it('slow', () => {
    expect(matchIntent('en', 'Speak slowly.').intent).toBe('slow');
  });
  it('stop', () => {
    expect(matchIntent('en', 'Stop speaking.').intent).toBe('stop');
  });
});

describe('voice intents - Tamil', () => {
  it('next dose', () => {
    expect(matchIntent('ta', 'அடுத்த மருந்து என்ன').intent).toBe('next_dose');
  });
  it('daily plan', () => {
    expect(matchIntent('ta', 'தினசரி திட்டத்தை படி').intent).toBe('daily_plan');
  });
  it('scan', () => {
    expect(matchIntent('ta', 'பாக்கெட்டை ஸ்கேன் செய்').intent).toBe('scan');
  });
  it('help', () => {
    expect(matchIntent('ta', 'உதவி').intent).toBe('help');
  });
  it('repeat', () => {
    expect(matchIntent('ta', 'மீண்டும் சொல்').intent).toBe('repeat');
  });
  it('slow', () => {
    expect(matchIntent('ta', 'மெதுவாக பேசு').intent).toBe('slow');
  });
  it('stop', () => {
    expect(matchIntent('ta', 'நிறுத்து').intent).toBe('stop');
  });
});

describe('voice intents - Hindi', () => {
  it('next dose', () => {
    expect(matchIntent('hi', 'मेरी अगली दवा क्या है').intent).toBe('next_dose');
  });
  it('daily plan', () => {
    expect(matchIntent('hi', 'दैनिक योजना पढ़ें').intent).toBe('daily_plan');
  });
  it('scan', () => {
    expect(matchIntent('hi', 'पैकेट स्कैन करें').intent).toBe('scan');
  });
  it('help', () => {
    expect(matchIntent('hi', 'मदद').intent).toBe('help');
  });
  it('repeat', () => {
    expect(matchIntent('hi', 'फिर से बोलें').intent).toBe('repeat');
  });
  it('slow', () => {
    expect(matchIntent('hi', 'धीरे बोलें').intent).toBe('slow');
  });
  it('stop', () => {
    expect(matchIntent('hi', 'रुकें').intent).toBe('stop');
  });
});

describe('unknown rejection', () => {
  it('rejects gibberish', () => {
    expect(matchIntent('en', 'blah blah blah').intent).toBe('unknown');
  });
  it('rejects empty', () => {
    expect(matchIntent('en', '').intent).toBe('unknown');
  });
});

describe('unsafe medical commands', () => {
  it('change dose', () => {
    expect(matchIntent('en', 'change my dose').intent).toBe('unsafe_medical');
  });
  it('stop taking medicine', () => {
    expect(matchIntent('en', 'stop taking my medicine').intent).toBe('unsafe_medical');
  });
  it('drug interaction', () => {
    expect(matchIntent('en', 'drug interaction check').intent).toBe('unsafe_medical');
  });
  it('double dose', () => {
    expect(matchIntent('en', 'can I take a double dose').intent).toBe('unsafe_medical');
  });
  it('does not treat stop speaking as unsafe', () => {
    expect(matchIntent('en', 'stop speaking').intent).toBe('stop');
  });
});
