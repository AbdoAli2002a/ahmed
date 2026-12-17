import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { CalmDeskVisual } from "./StudyIllustration";

interface SoundChannel {
  id: "rain" | "library" | "alpha";
  label: string;
  description: string;
  volume: number;
}

export function AmbientSoundMixer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [channels, setChannels] = useState<SoundChannel[]>([
    {
      id: "rain",
      label: "مطر هادئ",
      description: "صوت مطر لطيف يعزل الضوضاء الخارجية.",
      volume: 45,
    },
    {
      id: "library",
      label: "أجواء المكتبة الدافئة",
      description: "ضوضاء بيضاء دافئة تحاكي هدوء القراءة.",
      volume: 25,
    },
    {
      id: "alpha",
      label: "نغمات ألفا للتركيز",
      description: "ترددات موسيقية ناعمة لتهدئة القلق الذهني.",
      volume: 30,
    },
  ]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRefs = useRef<Record<string, GainNode | null>>({
    rain: null,
    library: null,
    alpha: null,
  });

  const stopAudioEngine = () => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    gainRefs.current = { rain: null, library: null, alpha: null };
  };

  useEffect(() => {
    return () => {
      stopAudioEngine();
    };
  }, []);

  const startAudioEngine = () => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;

    // 1. Rain (filtered pink-like noise)
    const bufferSize = ctx.sampleRate * 2;
    const rainBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const rainData = rainBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      rainData[i] = (b0 + b1 + b2 + white * 0.02) * 0.28;
    }
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = rainBuffer;
    rainSource.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 900;
    rainFilter.Q.value = 0.6;

    const rainGain = ctx.createGain();
    const rainVol = channels.find((c) => c.id === "rain")?.volume ?? 40;
    rainGain.gain.value = (rainVol / 100) * 0.35;

    rainSource.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(ctx.destination);
    rainSource.start();
    gainRefs.current.rain = rainGain;

    // 2. Library warm brown noise
    const libBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const libData = libBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      libData[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = libData[i];
      libData[i] *= 0.8;
    }
    const libSource = ctx.createBufferSource();
    libSource.buffer = libBuffer;
    libSource.loop = true;

    const libFilter = ctx.createBiquadFilter();
    libFilter.type = "lowpass";
    libFilter.frequency.value = 340;

    const libGain = ctx.createGain();
    const libVol = channels.find((c) => c.id === "library")?.volume ?? 25;
    libGain.gain.value = (libVol / 100) * 0.45;

    libSource.connect(libFilter);
    libFilter.connect(libGain);
    libGain.connect(ctx.destination);
    libSource.start();
    gainRefs.current.library = libGain;

    // 3. Soft Alpha harmonic drone (warm triad)
    const alphaGain = ctx.createGain();
    const alphaVol = channels.find((c) => c.id === "alpha")?.volume ?? 30;
    alphaGain.gain.value = (alphaVol / 100) * 0.06;
    alphaGain.connect(ctx.destination);

    [174, 261.63, 348].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.connect(alphaGain);
      osc.start();
    });
    gainRefs.current.alpha = alphaGain;
  };

  const toggleMasterPlay = () => {
    if (isPlaying) {
      stopAudioEngine();
      setIsPlaying(false);
    } else {
      startAudioEngine();
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (id: SoundChannel["id"], value: number) => {
    setChannels((prev) => prev.map((ch) => (ch.id === id ? { ...ch, volume: value } : ch)));
    const gainNode = gainRefs.current[id];
    if (gainNode && audioCtxRef.current) {
      const scale = id === "alpha" ? 0.06 : id === "library" ? 0.45 : 0.35;
      gainNode.gain.setTargetAtTime((value / 100) * scale, audioCtxRef.current.currentTime, 0.05);
    }
  };

  return (
    <section
      id="media-section"
      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
        <div>
          <p className="text-xs font-semibold text-[var(--accent-gold)] mb-1">
            ثالثاً: وسائط التهدئة والتركيز
          </p>
          <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
            مازج الأصوات الهادئة أثناء المذاكرة
          </h2>
        </div>

        <button
          type="button"
          onClick={toggleMasterPlay}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isPlaying
              ? "bg-[var(--accent-teal)] text-white"
              : "bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white"
          }`}
        >
          {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{isPlaying ? "إيقاف الأصوات" : "تشغيل الأجواء الصوتية"}</span>
        </button>
      </div>

      <p className="text-sm text-[var(--ink-muted)] mt-4 mb-6">
        تُساعد الأصوات الطبيعية المتوازنة على حجب المشتّتات المفاجئة وتهدئة التوتر الذهني قبل القراءة أو حل المسائل.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        <div className="md:col-span-5">
          <CalmDeskVisual isPlaying={isPlaying} />
        </div>

        <div className="md:col-span-7 flex flex-col justify-between gap-4">
          {channels.map((ch) => (
            <div
              key={ch.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor={`slider-${ch.id}`}
                  className="text-sm font-bold text-[var(--ink-primary)]"
                >
                  {ch.label}
                </label>
                <span className="font-mono-nums text-xs font-semibold text-[var(--accent-gold)]">
                  {ch.volume}%
                </span>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mb-2.5">{ch.description}</p>
              <input
                id={`slider-${ch.id}`}
                type="range"
                min={0}
                max={100}
                value={ch.volume}
                onChange={(e) => handleVolumeChange(ch.id, Number(e.target.value))}
                className="w-full accent-[var(--accent-gold)] cursor-pointer"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
