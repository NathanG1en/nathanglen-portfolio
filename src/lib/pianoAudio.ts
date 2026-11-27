export type PianoVoice = "grand" | "honkytonk" | "oboe";

export const PIANO_VOICES: { id: PianoVoice; label: string }[] = [
  { id: "grand", label: "Grand" },
  { id: "honkytonk", label: "Honky-Tonk" },
  { id: "oboe", label: "Oboe" },
];

export interface RiffStep {
  notes: string[];
  durationMs: number;
}

// Pickup dyad (F#4+B4) + measure from "A Thousand Miles" sheet music (at ~96 BPM)
export const THOUSAND_MILES_RIFF: RiffStep[] = [
  { notes: ["F#4", "B4"], durationMs: 155 },
  { notes: ["B5"], durationMs: 155 },
  { notes: ["B4"], durationMs: 155 },
  { notes: ["B5"], durationMs: 155 },
  { notes: ["A#5"], durationMs: 155 },
  { notes: ["B4"], durationMs: 155 },
  { notes: ["A#5"], durationMs: 310 },
  { notes: ["F#5"], durationMs: 760 },
];

const SHARP_TO_FLAT: Record<string, string> = {
  "F#4": "Gb4",
  "G#4": "Ab4",
  "A#4": "Bb4",
  "C#5": "Db5",
  "D#5": "Eb5",
  "F#5": "Gb5",
  "G#5": "Ab5",
  "A#5": "Bb5",
};

const FREQ_MAP: { note: string; freq: number }[] = [
  { note: "F4", freq: 349.23 },
  { note: "Gb4", freq: 369.99 },
  { note: "G4", freq: 392.0 },
  { note: "Ab4", freq: 415.3 },
  { note: "A4", freq: 440.0 },
  { note: "Bb4", freq: 466.16 },
  { note: "B4", freq: 493.88 },
  { note: "C5", freq: 523.25 },
  { note: "Db5", freq: 554.37 },
  { note: "D5", freq: 587.33 },
  { note: "Eb5", freq: 622.25 },
  { note: "E5", freq: 659.25 },
  { note: "F5", freq: 698.46 },
  { note: "Gb5", freq: 739.99 },
  { note: "G5", freq: 783.99 },
  { note: "Ab5", freq: 830.61 },
  { note: "A5", freq: 880.0 },
  { note: "Bb5", freq: 932.33 },
  { note: "B5", freq: 987.77 },
];

const VOICE_FOLDERS: Record<PianoVoice, string> = {
  grand: "/sounds/soundfont/acoustic_grand_piano",
  honkytonk: "/sounds/soundfont/honkytonk_piano",
  oboe: "/sounds/soundfont/oboe",
};

const ALL_PIANO_NOTES = [
  "F4", "Gb4", "G4", "Ab4", "A4", "Bb4", "B4",
  "C5", "Db5", "D5", "Eb5", "E5", "F5", "Gb5", "G5", "Ab5", "A5", "Bb5", "B5",
];

class PianoSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private sampleCache = new Map<string, AudioBuffer>();
  private pendingLoads = new Map<string, Promise<AudioBuffer | null>>();
  private preloadedVoices = new Set<PianoVoice>();

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;

    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;

      const ctx = new Ctx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0.75;
      master.connect(ctx.destination);
      this.masterGain = master;

      // Gentle natural acoustic room bloom
      const irLen = Math.floor(ctx.sampleRate * 0.8);
      const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        for (let i = 0; i < irLen; i++) {
          const decay = Math.pow(1 - i / irLen, 3.2);
          data[i] = (Math.random() * 2 - 1) * decay * 0.2;
        }
      }
      const convolver = ctx.createConvolver();
      convolver.buffer = ir;
      const wet = ctx.createGain();
      wet.gain.value = 0.16;
      convolver.connect(wet);
      wet.connect(master);
      this.reverbNode = convolver;
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  normalizeNote(note: string): string {
    return SHARP_TO_FLAT[note] || note;
  }

  resolveNoteName(target: number | string): string {
    if (typeof target === "string") {
      return this.normalizeNote(target);
    }
    let closest = FREQ_MAP[0].note;
    let minDiff = Infinity;
    for (const item of FREQ_MAP) {
      const diff = Math.abs(item.freq - target);
      if (diff < minDiff) {
        minDiff = diff;
        closest = item.note;
      }
    }
    return closest;
  }

  async loadSample(voice: PianoVoice, noteName: string): Promise<AudioBuffer | null> {
    const norm = this.normalizeNote(noteName);
    const cacheKey = `${voice}:${norm}`;

    if (this.sampleCache.has(cacheKey)) {
      return this.sampleCache.get(cacheKey)!;
    }

    if (this.pendingLoads.has(cacheKey)) {
      return this.pendingLoads.get(cacheKey)!;
    }

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const folder = VOICE_FOLDERS[voice];
    const url = `${folder}/${norm}.mp3`;

    const loadPromise = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await new Promise<AudioBuffer>((resolve, reject) => {
          ctx.decodeAudioData(arrayBuf, resolve, reject);
        });
        this.sampleCache.set(cacheKey, audioBuf);
        return audioBuf;
      } catch {
        return null;
      } finally {
        this.pendingLoads.delete(cacheKey);
      }
    })();

    this.pendingLoads.set(cacheKey, loadPromise);
    return loadPromise;
  }

  preload(voice: PianoVoice = "grand"): void {
    if (typeof window === "undefined" || this.preloadedVoices.has(voice)) return;
    this.preloadedVoices.add(voice);
    this.ensureContext();
    for (const note of ALL_PIANO_NOTES) {
      this.loadSample(voice, note).catch(() => {});
    }
  }

  play(target: number | string, voice: PianoVoice = "grand", sustainSec = 1.35): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const noteName = this.resolveNoteName(target);
    const cacheKey = `${voice}:${noteName}`;
    const cachedBuffer = this.sampleCache.get(cacheKey);

    if (cachedBuffer) {
      this.triggerSample(ctx, cachedBuffer, sustainSec);
      return;
    }

    // Load and play as soon as decoded
    this.loadSample(voice, noteName).then((buf) => {
      if (buf && this.ctx) {
        this.triggerSample(this.ctx, buf, sustainSec);
      }
    });
  }

  private triggerSample(ctx: AudioContext, buffer: AudioBuffer, sustainSec: number) {
    if (!this.masterGain) return;

    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.95, now);
    const releaseStart = Math.min(now + sustainSec * 0.8, now + buffer.duration * 0.85);
    const endTime = Math.min(now + sustainSec + 0.35, now + buffer.duration);
    env.gain.setValueAtTime(0.95, releaseStart);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    source.connect(env);
    env.connect(this.masterGain);
    if (this.reverbNode) {
      env.connect(this.reverbNode);
    }

    source.start(now);
    source.stop(endTime);
  }
}

export const pianoEngine = new PianoSoundEngine();
