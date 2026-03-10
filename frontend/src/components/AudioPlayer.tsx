"use client";

import { useEffect, useRef } from "react";
import { Headphones, Play, Pause, Volume2, VolumeX, SkipBack, SkipForward } from "lucide-react";
import { useAudioStore } from "@/stores";

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);

  const {
    currentAudio,
    isPlaying,
    currentTime,
    duration,
    volume,
    setIsPlaying,
    setCurrentTime,
    setDuration,
    setVolume,
  } = useAudioStore();

  // Sync source quando audio muda
  useEffect(() => {
    const el = audioRef.current;
    if (!el || !currentAudio) return;

    // O backend retorna um local_path em /tmp/uuid.mp3
    // Precisamos de um endpoint para servir o arquivo.
    // Por hora usamos o path relativo — ajustar no deploy.
    el.src = `http://localhost:8000/api/audio/${currentAudio.id}`;
    el.load();
    el.play().catch(() => {}); // autoplay pode ser bloqueado
  }, [currentAudio]);

  // Sync play/pause
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.play().catch(() => setIsPlaying(false));
    } else {
      el.pause();
    }
  }, [isPlaying, setIsPlaying]);

  // Sync volume
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <>
      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <div className="fixed bottom-0 left-0 right-0 h-20 glass border-t border-slate-800 flex items-center justify-between px-8 z-50">
        {/* Info do audio */}
        <div className="flex items-center gap-4 w-64 shrink-0">
          <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center shrink-0">
            <Headphones
              className={`w-5 h-5 ${isPlaying ? "text-brand-purple animate-pulse" : "text-brand-blue"}`}
            />
          </div>
          <div className="min-w-0">
            <h4 className="text-slate-200 font-medium text-sm truncate">
              {currentAudio?.title || "Nenhum audio selecionado"}
            </h4>
            <p className="text-slate-500 text-xs mt-0.5">
              {currentAudio ? (isPlaying ? "Tocando..." : "Pausado") : "Selecione um podcast"}
            </p>
          </div>
        </div>

        {/* Controles + progress */}
        <div className="flex-1 flex flex-col items-center gap-1.5 max-w-lg px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                if (audioRef.current) audioRef.current.currentTime = Math.max(0, currentTime - 10);
              }}
              disabled={!currentAudio}
              className="text-slate-500 hover:text-slate-300 disabled:opacity-30 transition-colors"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              onClick={togglePlay}
              disabled={!currentAudio}
              className="w-9 h-9 rounded-full bg-white flex items-center justify-center hover:bg-slate-200 disabled:opacity-30 transition-all"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-slate-900 fill-slate-900" />
              ) : (
                <Play className="w-4 h-4 text-slate-900 fill-slate-900 ml-0.5" />
              )}
            </button>

            <button
              onClick={() => {
                if (audioRef.current) audioRef.current.currentTime = Math.min(duration, currentTime + 10);
              }}
              disabled={!currentAudio}
              className="text-slate-500 hover:text-slate-300 disabled:opacity-30 transition-colors"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          {/* Barra de progresso com seek */}
          <div className="flex items-center gap-2 w-full">
            <span className="text-slate-500 text-xs w-10 text-right">{formatTime(currentTime)}</span>
            <div className="flex-1 relative h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full bg-gradient-to-r from-brand-blue to-brand-purple rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                disabled={!currentAudio}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-default"
              />
            </div>
            <span className="text-slate-500 text-xs w-10">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume */}
        <div className="flex items-center gap-2 w-32 justify-end">
          <button
            onClick={() => setVolume(volume > 0 ? 0 : 1)}
            className="text-slate-500 hover:text-slate-300 transition-colors"
          >
            {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-16 accent-brand-purple cursor-pointer"
          />
        </div>
      </div>
    </>
  );
}
