"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { useSiteLanguage } from "@/app/site-language-provider";

const SKIP_SECONDS = 5;
const BARS = [38, 62, 84, 52, 96, 70, 44, 78, 100, 66, 48, 88, 58, 74, 40, 92, 64, 50, 80, 56, 34];

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

// Ovozli izoh uchun pleyer: katta play/pause, 5 soniyaga orqaga va oldinga, vaqt chizig‘i.
export function ExplanationPlayer({ src }: { src: string }) {
  const { t } = useSiteLanguage();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Brauzer o‘zi ijro etishga ruxsat bermasa, foydalanuvchi play tugmasini bosadi.
    audioRef.current?.play().catch(() => {});
  }, []);

  // Vaqt chizig‘i silliq yursin: `timeupdate` sekundiga atigi 3–4 marta keladi.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      setTime(audioRef.current?.currentTime || 0);
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [playing]);

  const progress = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (failed) {
      setFailed(false);
      audio.load();
    }
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }

  function seek(seconds: number) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = Math.max(0, Math.min(duration, seconds));
    setTime(audio.currentTime);
  }

  return (
    <div className={`izohPlayer ${playing ? "isPlaying" : ""}`}>
      <audio
        ref={audioRef}
        preload="auto"
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setTime(duration);
        }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onDurationChange={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
        onError={() => {
          setFailed(true);
          setPlaying(false);
        }}
      />

      <div className="izohWave" aria-hidden="true">
        {BARS.map((height, index) => (
          <span
            key={index}
            className={(index + 0.5) / BARS.length <= progress / 100 ? "isPlayed" : ""}
            style={{ height: `${height}%`, animationDelay: `${(index % 7) * -0.13}s` }}
          />
        ))}
      </div>

      <input
        className="izohSeek"
        type="range"
        min={0}
        max={duration || 1}
        step={0.01}
        value={Math.min(time, duration || 1)}
        onChange={(event) => seek(Number(event.target.value))}
        style={{ background: `linear-gradient(to right, #2563eb ${progress}%, var(--border) ${progress}%)` }}
        aria-label={t("public.audioPosition")}
      />
      <div className="izohTimes">
        <span>{formatTime(time)}</span>
        <span>{formatTime(duration)}</span>
      </div>

      <div className="izohControls">
        <button className="izohSkip" type="button" onClick={() => seek(time - SKIP_SECONDS)} aria-label={t("public.audioBack")}>
          <RotateCcw className="lucide" aria-hidden="true" />
          <span>{SKIP_SECONDS}</span>
        </button>
        <button className="izohPlay" type="button" onClick={toggle} aria-label={playing ? t("public.audioPause") : t("public.audioPlay")} autoFocus>
          {playing ? <Pause className="lucide" aria-hidden="true" /> : <Play className="lucide izohPlayIcon" aria-hidden="true" />}
        </button>
        <button className="izohSkip" type="button" onClick={() => seek(time + SKIP_SECONDS)} aria-label={t("public.audioForward")}>
          <RotateCw className="lucide" aria-hidden="true" />
          <span>{SKIP_SECONDS}</span>
        </button>
      </div>

      {failed ? <div className="izohError">{t("public.audioError")}</div> : null}
    </div>
  );
}
