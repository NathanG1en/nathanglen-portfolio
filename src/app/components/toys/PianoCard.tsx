"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Square, Volume2 } from "lucide-react";
import FieldCard from "../FieldCard";
import {
  PIANO_VOICES,
  THOUSAND_MILES_RIFF,
  pianoEngine,
  type PianoVoice,
} from "@/lib/pianoAudio";

interface PianoKey {
  note: string;
  freq: number;
  isSharp?: boolean;
  afterWhiteIndex?: number;
}

const WHITE_KEYS: PianoKey[] = [
  { note: "F4", freq: 349.23 },
  { note: "G4", freq: 392.0 },
  { note: "A4", freq: 440.0 },
  { note: "B4", freq: 493.88 },
  { note: "C5", freq: 523.25 },
  { note: "D5", freq: 587.33 },
  { note: "E5", freq: 659.25 },
  { note: "F5", freq: 698.46 },
  { note: "G5", freq: 783.99 },
  { note: "A5", freq: 880.0 },
  { note: "B5", freq: 987.77 },
];

const BLACK_KEYS: PianoKey[] = [
  { note: "F#4", freq: 369.99, isSharp: true, afterWhiteIndex: 0 },
  { note: "G#4", freq: 415.3, isSharp: true, afterWhiteIndex: 1 },
  { note: "A#4", freq: 466.16, isSharp: true, afterWhiteIndex: 2 },
  { note: "C#5", freq: 554.37, isSharp: true, afterWhiteIndex: 4 },
  { note: "D#5", freq: 622.25, isSharp: true, afterWhiteIndex: 5 },
  { note: "F#5", freq: 739.99, isSharp: true, afterWhiteIndex: 7 },
  { note: "G#5", freq: 830.61, isSharp: true, afterWhiteIndex: 8 },
  { note: "A#5", freq: 932.33, isSharp: true, afterWhiteIndex: 9 },
];

const ALL_KEYS = [...WHITE_KEYS, ...BLACK_KEYS];

export default function PianoCard() {
  const timersRef = useRef<number[]>([]);
  const [activeNotes, setActiveNotes] = useState<string[]>([]);
  const [isPlayingRiff, setIsPlayingRiff] = useState(false);
  const [voice, setVoice] = useState<PianoVoice>("piano");

  useEffect(() => {
    pianoEngine.preloadVoice(voice);
  }, [voice]);

  const playNotes = (notes: string[], durationMs = 450, chosenVoice = voice) => {
    const matched = notes
      .map((n) => ALL_KEYS.find((k) => k.note === n))
      .filter((k): k is PianoKey => Boolean(k));
    if (matched.length === 0) return;

    const labels = matched.map((m) => m.note);
    setActiveNotes(labels);
    window.setTimeout(() => {
      setActiveNotes((curr) =>
        curr.filter((item) => !labels.includes(item))
      );
    }, Math.min(durationMs, 240));

    for (const key of matched) {
      pianoEngine.play(key.freq, chosenVoice, durationMs / 1000 + 0.75);
    }
  };

  const stopRiff = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsPlayingRiff(false);
    setActiveNotes([]);
  };

  const playRiff = () => {
    if (isPlayingRiff) {
      stopRiff();
      return;
    }

    setIsPlayingRiff(true);
    let elapsed = 0;

    THOUSAND_MILES_RIFF.forEach((step) => {
      const id = window.setTimeout(() => {
        playNotes(step.notes, step.durationMs + 220, voice);
      }, elapsed);
      timersRef.current.push(id);
      elapsed += step.durationMs;
    });

    const endId = window.setTimeout(() => {
      setIsPlayingRiff(false);
      setActiveNotes([]);
    }, elapsed + 140);
    timersRef.current.push(endId);
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <FieldCard className="lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-pixel text-xl font-bold tracking-tight text-desk-ink">
            Learning Piano
          </h3>
          <p className="mt-1 text-sm text-desk-ink-muted">
            Beginner — working through &ldquo;A Thousand Miles&rdquo;.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex rounded-[4px] border-2 border-desk-border bg-desk-muted p-0.5 font-pixel text-xs"
            role="group"
            aria-label="Piano sound"
          >
            {PIANO_VOICES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setVoice(item.id)}
                className={`rounded-[2px] px-2.5 py-0.5 font-semibold transition-colors ${
                  voice === item.id
                    ? "bg-desk-surface text-desk-ink shadow-sm"
                    : "text-desk-ink-muted hover:text-desk-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={playRiff}
            className="wood-button inline-flex items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-accent px-3.5 py-1.5 font-pixel text-xs font-semibold text-accent-ink transition-opacity hover:opacity-90"
          >
            {isPlayingRiff ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                Stop
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" />
                Play riff
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mahogany wood piano casing */}
      <div className="relative mt-5 select-none rounded-[4px] border-2 border-desk-border-strong bg-wood-dark p-3 shadow-inner">
        <div className="mb-2 h-1.5 w-full rounded-[2px] bg-wood" />
        <div className="relative flex h-32 w-full gap-1">
          {WHITE_KEYS.map((key) => {
            const active = activeNotes.includes(key.note);
            return (
              <button
                key={key.note}
                type="button"
                aria-label={`Play ${key.note}`}
                onPointerDown={() => playNotes([key.note])}
                className={`relative flex flex-1 items-end justify-center rounded-b-[3px] border-2 pb-2 font-mono text-[10px] transition-all duration-75 ${
                  active
                    ? "translate-y-0.5 border-accent bg-accent-soft text-accent shadow-none"
                    : "border-[#5a3b24] bg-[#fbf4e4] text-[#5d4531] shadow-[inset_0_-4px_0_#d8c7a8] hover:bg-[#fff9ec]"
                }`}
              >
                <span>{key.note.replace(/\d/, "")}</span>
              </button>
            );
          })}

          {BLACK_KEYS.map((key) => {
            const active = activeNotes.includes(key.note);
            const leftPercent =
              (((key.afterWhiteIndex ?? 0) + 1) / WHITE_KEYS.length) * 100;

            return (
              <button
                key={key.note}
                type="button"
                aria-label={`Play ${key.note}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  playNotes([key.note]);
                }}
                style={{ left: `calc(${leftPercent}% - 3.2%)` }}
                className={`absolute top-0 z-20 h-[58%] w-[6.4%] rounded-b-[3px] border-2 transition-all duration-75 ${
                  active
                    ? "translate-y-0.5 border-accent bg-accent text-accent-ink"
                    : "border-[#140d08] bg-[#2a1d14] text-[#f5ebd5] shadow-[inset_0_-4px_0_#140d08] hover:bg-[#3a291d]"
                }`}
              />
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#e6d6b5]">
          <span className="inline-flex items-center gap-1">
            <Volume2 className="h-3 w-3" />
            Click or tap keys to play
          </span>
          <span className="font-mono">
            {activeNotes.length > 0 ? `Note: ${activeNotes.join(" + ")}` : "F4 — B5"}
          </span>
        </div>
      </div>
    </FieldCard>
  );
}
