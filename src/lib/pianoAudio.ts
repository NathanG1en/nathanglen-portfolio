export type PianoVoice = "piano" | "rhodes" | "celesta";

export const PIANO_VOICES: { id: PianoVoice; label: string }[] = [
  { id: "piano", label: "Upright" },
  { id: "rhodes", label: "Rhodes" },
  { id: "celesta", label: "Celesta" },
];

export const THOUSAND_MILES_RIFF: { note: string; durationMs: number }[] = [
  { note: "B4", durationMs: 210 },
  { note: "F#4", durationMs: 210 },
  { note: "B3", durationMs: 210 },
  { note: "B4", durationMs: 210 },
  { note: "F#4", durationMs: 210 },
  { note: "B3", durationMs: 210 },
  { note: "A#4", durationMs: 210 },
  { note: "F#4", durationMs: 210 },
  { note: "B3", durationMs: 210 },
  { note: "A#4", durationMs: 210 },
  { note: "F#4", durationMs: 210 },
  { note: "D#4", durationMs: 210 },
  { note: "E4", durationMs: 210 },
  { note: "F#4", durationMs: 420 },
];

class PianoSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private hammerBuffer: AudioBuffer | null = null;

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
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      this.masterGain = master;

      // Short, warm wooden-room impulse response for natural bloom
      const irLen = Math.floor(ctx.sampleRate * 0.75);
      const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        for (let i = 0; i < irLen; i++) {
          const decay = Math.pow(1 - i / irLen, 3.2);
          data[i] = (Math.random() * 2 - 1) * decay * 0.35;
        }
      }
      const convolver = ctx.createConvolver();
      convolver.buffer = ir;
      const wet = ctx.createGain();
      wet.gain.value = 0.24;
      convolver.connect(wet);
      wet.connect(master);
      this.reverbNode = convolver;

      // Tiny felt-hammer thump noise buffer (25ms)
      const hLen = Math.floor(ctx.sampleRate * 0.025);
      const hBuf = ctx.createBuffer(1, hLen, ctx.sampleRate);
      const hData = hBuf.getChannelData(0);
      for (let i = 0; i < hLen; i++) {
        hData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / hLen, 2);
      }
      this.hammerBuffer = hBuf;
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  play(freq: number, voice: PianoVoice = "piano", sustainSec = 1.25): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const voiceBus = ctx.createGain();

    // Route dry + subtle room reverb
    const dry = ctx.createGain();
    dry.gain.value = 0.88;
    voiceBus.connect(dry);
    dry.connect(this.masterGain);
    if (this.reverbNode) {
      voiceBus.connect(this.reverbNode);
    }

    if (voice === "piano") {
      this.triggerUprightPiano(ctx, voiceBus, freq, now, sustainSec);
    } else if (voice === "rhodes") {
      this.triggerRhodes(ctx, voiceBus, freq, now, sustainSec);
    } else {
      this.triggerCelesta(ctx, voiceBus, freq, now, sustainSec);
    }
  }

  private triggerUprightPiano(
    ctx: AudioContext,
    out: GainNode,
    freq: number,
    now: number,
    sustainSec: number
  ) {
    // Dynamic brightness low-pass filter (bright felt strike -> warm wooden decay)
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(Math.min(6200, freq * 8.5), now);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(420, freq * 2.1),
      now + 0.28
    );

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.32, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.11, now + 0.22);
    env.gain.exponentialRampToValueAtTime(0.0008, now + sustainSec);

    filter.connect(env);
    env.connect(out);

    // Weighted harmonics + slight unison detuning for authentic string body
    const partials: { ratio: number; detune: number; amp: number; type: OscillatorType }[] = [
      { ratio: 1, detune: -3.2, amp: 0.48, type: "triangle" },
      { ratio: 1, detune: 3.2, amp: 0.44, type: "sine" },
      { ratio: 2, detune: 1.5, amp: 0.26, type: "sine" },
      { ratio: 3, detune: -1.5, amp: 0.12, type: "sine" },
      { ratio: 4, detune: 0, amp: 0.06, type: "sine" },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const pGain = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(freq * p.ratio, now);
      osc.detune.setValueAtTime(p.detune, now);
      pGain.gain.setValueAtTime(p.amp, now);
      osc.connect(pGain);
      pGain.connect(filter);
      osc.start(now);
      osc.stop(now + sustainSec + 0.05);
    }

    // Soft felt hammer strike transient
    if (this.hammerBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.hammerBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = Math.min(2800, freq * 3.5);
      bp.Q.value = 1.4;
      const hGain = ctx.createGain();
      hGain.gain.value = 0.14;
      noise.connect(bp);
      bp.connect(hGain);
      hGain.connect(out);
      noise.start(now);
    }
  }

  private triggerRhodes(
    ctx: AudioContext,
    out: GainNode,
    freq: number,
    now: number,
    sustainSec: number
  ) {
    // Warm fundamental body
    const body = ctx.createOscillator();
    body.type = "sine";
    body.frequency.setValueAtTime(freq, now);

    const subWarmth = ctx.createOscillator();
    subWarmth.type = "triangle";
    subWarmth.frequency.setValueAtTime(freq, now);
    subWarmth.detune.setValueAtTime(4, now);

    const bodyEnv = ctx.createGain();
    bodyEnv.gain.setValueAtTime(0.0001, now);
    bodyEnv.gain.linearRampToValueAtTime(0.32, now + 0.01);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0008, now + sustainSec * 1.15);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.28;

    body.connect(bodyEnv);
    subWarmth.connect(subGain);
    subGain.connect(bodyEnv);
    bodyEnv.connect(out);

    // Classic electric-piano tine bell overtone on attack
    const tine = ctx.createOscillator();
    tine.type = "sine";
    tine.frequency.setValueAtTime(freq * 4, now);
    const tineEnv = ctx.createGain();
    tineEnv.gain.setValueAtTime(0.0001, now);
    tineEnv.gain.linearRampToValueAtTime(0.09, now + 0.004);
    tineEnv.gain.exponentialRampToValueAtTime(0.0005, now + 0.16);

    tine.connect(tineEnv);
    tineEnv.connect(out);

    body.start(now);
    subWarmth.start(now);
    tine.start(now);
    body.stop(now + sustainSec * 1.2);
    subWarmth.stop(now + sustainSec * 1.2);
    tine.stop(now + 0.2);
  }

  private triggerCelesta(
    ctx: AudioContext,
    out: GainNode,
    freq: number,
    now: number,
    sustainSec: number
  ) {
    const partials = [
      { ratio: 1, amp: 0.34, dur: sustainSec },
      { ratio: 2, amp: 0.16, dur: sustainSec * 0.7 },
      { ratio: 3.01, amp: 0.08, dur: 0.35 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * p.ratio, now);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(p.amp, now + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0005, now + p.dur);
      osc.connect(env);
      env.connect(out);
      osc.start(now);
      osc.stop(now + p.dur + 0.04);
    }
  }
}

export const pianoEngine = new PianoSoundEngine();
