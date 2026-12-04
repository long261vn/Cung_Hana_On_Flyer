import type { DialogueLine } from '../types/flyers';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SfxKind = 'correct' | 'wrong' | 'flip' | 'pop' | 'victory' | 'click';

export function playSfx(kind: SfxKind, muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (kind === 'correct') {
    playTone(523.25, 0, 0.14, 'triangle', 0.09);
    playTone(659.25, 0.09, 0.2, 'triangle', 0.09);
  } else if (kind === 'wrong') {
    playTone(260, 0, 0.16, 'sine', 0.07);
    playTone(215, 0.1, 0.18, 'sine', 0.06);
  } else if (kind === 'flip' || kind === 'click') {
    playTone(440, 0, 0.06, 'sine', 0.04);
  } else if (kind === 'pop') {
    playTone(620, 0, 0.07, 'triangle', 0.08);
    playTone(880, 0.04, 0.09, 'sine', 0.07);
  } else if (kind === 'victory') {
    playTone(523.25, 0, 0.13, 'triangle', 0.09);
    playTone(659.25, 0.11, 0.13, 'triangle', 0.09);
    playTone(783.99, 0.22, 0.15, 'triangle', 0.09);
    playTone(1046.5, 0.34, 0.3, 'triangle', 0.1);
  }
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

let defaultSpeechAccent: 'en-GB' | 'en-US' = 'en-GB';

export function setDefaultSpeechAccent(accent: 'en-GB' | 'en-US'): void {
  defaultSpeechAccent = accent;
}

function pickEnglishVoice(
  preferFemale = true,
  accent: 'en-GB' | 'en-US' = defaultSpeechAccent,
): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const targetPrefix = accent.toLowerCase();
  const preferred = voices.filter((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = preferred.length ? preferred : english;
  if (!pool.length) return null;

  const maleRegex = /\b(daniel|george|oliver|arthur|alex|david|mark|aaron|male|guy|ryan)\b/i;
  const femaleRegex = /\b(martha|serena|kate|samantha|victoria|karen|zira|susan|female|aria|jenny)\b/i;

  if (preferFemale) {
    const fem = pool.find((v) => femaleRegex.test(v.name));
    if (fem) return fem;
    return pool[0];
  }
  const male = pool.find((v) => maleRegex.test(v.name));
  if (male) return male;
  return pool.length > 1 ? pool[1] : pool[0];
}

function formatTextForSpeech(text: string): string {
  // Turn "R - O - C - K - E - T" or "S-I-L-V-E-R" into comma-paused letters so TTS spells clearly
  return text.replace(/\b([A-Z](?:\s*-\s*[A-Z]){2,})\b/g, (match) =>
    match
      .split('-')
      .map((ch) => ch.trim())
      .join(', '),
  );
}

export function speakText(
  text: string,
  options?: { rate?: 'normal' | 'slow'; pitch?: number; muted?: boolean; accent?: 'en-GB' | 'en-US' },
): boolean {
  if (options?.muted || !isSpeechSupported()) return false;
  window.speechSynthesis.cancel();

  const accent = options?.accent ?? defaultSpeechAccent;
  const utter = new SpeechSynthesisUtterance(formatTextForSpeech(text));
  const voice = pickEnglishVoice(true, accent);
  if (voice) utter.voice = voice;
  utter.lang = voice?.lang || accent;
  utter.rate = options?.rate === 'slow' ? 0.74 : 0.94;
  utter.pitch = options?.pitch ?? 1.02;

  window.speechSynthesis.speak(utter);
  return true;
}

export function speakDialogue(
  lines: DialogueLine[],
  options: {
    rate?: 'normal' | 'slow';
    muted?: boolean;
    accent?: 'en-GB' | 'en-US';
    onLineStart?: (index: number) => void;
    onComplete?: () => void;
  },
): () => void {
  if (options.muted || !isSpeechSupported() || lines.length === 0) {
    options.onComplete?.();
    return () => {};
  }

  let cancelled = false;
  window.speechSynthesis.cancel();
  const accent = options.accent ?? defaultSpeechAccent;

  const speakNext = (idx: number) => {
    if (cancelled || idx >= lines.length) {
      if (!cancelled) options.onComplete?.();
      return;
    }

    const line = lines[idx];
    options.onLineStart?.(idx);

    const utter = new SpeechSynthesisUtterance(formatTextForSpeech(line.text));
    const voice = pickEnglishVoice(line.speaker === 'A', accent);
    if (voice) utter.voice = voice;
    utter.lang = voice?.lang || accent;
    utter.rate = options.rate === 'slow' ? 0.74 : 0.93;
    utter.pitch = line.speaker === 'A' ? 1.08 : 0.88;

    utter.onend = () => {
      if (!cancelled) {
        window.setTimeout(() => speakNext(idx + 1), options.rate === 'slow' ? 420 : 280);
      }
    };
    utter.onerror = () => {
      if (!cancelled) options.onComplete?.();
    };

    window.speechSynthesis.speak(utter);
  };

  speakNext(0);

  return () => {
    cancelled = true;
    window.speechSynthesis.cancel();
  };
}
