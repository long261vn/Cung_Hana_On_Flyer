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

function pickEnglishVoice(preferFemale = true): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const british = voices.filter((v) => v.lang.toLowerCase().startsWith('en-gb'));
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = british.length ? british : english;
  if (!pool.length) return null;

  if (!preferFemale && pool.length > 1) {
    return pool[1];
  }
  return pool[0];
}

export function speakText(
  text: string,
  options?: { rate?: 'normal' | 'slow'; pitch?: number; muted?: boolean },
): boolean {
  if (options?.muted || !isSpeechSupported()) return false;
  window.speechSynthesis.cancel();

  const utter = new SpeechSynthesisUtterance(text);
  const voice = pickEnglishVoice(true);
  if (voice) utter.voice = voice;
  utter.lang = voice?.lang || 'en-GB';
  utter.rate = options?.rate === 'slow' ? 0.78 : 0.94;
  utter.pitch = options?.pitch ?? 1.02;

  window.speechSynthesis.speak(utter);
  return true;
}

export function speakDialogue(
  lines: DialogueLine[],
  options: {
    rate?: 'normal' | 'slow';
    muted?: boolean;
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

  const speakNext = (idx: number) => {
    if (cancelled || idx >= lines.length) {
      if (!cancelled) options.onComplete?.();
      return;
    }

    const line = lines[idx];
    options.onLineStart?.(idx);

    const utter = new SpeechSynthesisUtterance(line.text);
    const voice = pickEnglishVoice(line.speaker === 'A');
    if (voice) utter.voice = voice;
    utter.lang = voice?.lang || 'en-GB';
    utter.rate = options.rate === 'slow' ? 0.78 : 0.93;
    utter.pitch = line.speaker === 'A' ? 1.08 : 0.9;

    utter.onend = () => {
      if (!cancelled) {
        window.setTimeout(() => speakNext(idx + 1), 260);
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
