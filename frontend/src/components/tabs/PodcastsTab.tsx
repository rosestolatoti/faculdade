"use client";

import { useState } from "react";
import { Headphones, Loader2, Sparkles, Play, Mic, Users, AlertCircle } from "lucide-react";
import { processAI, generateAudio } from "@/lib/api";
import { useDocumentStore, useAudioStore } from "@/stores";
import type { AudioAsset } from "@/types/api";

type VoiceMode = "duo" | "solo";

export default function PodcastsTab() {
  const [selectedMode, setSelectedMode] = useState<VoiceMode>("duo");
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [step, setStep] = useState("");

  const { currentContent, documents } = useDocumentStore();
  const { audios, addAudio, setCurrentAudio } = useAudioStore();

  const hasContent = !!currentContent || documents.length > 0;
  const contentToProcess = currentContent || documents[0]?.content || "";

  const handleGenerate = async () => {
    if (!contentToProcess) return;
    setIsGenerating(true);
    setErrorMsg("");

    try {
      // Passo 1: gerar script via IA
      setStep("Escrevendo o roteiro com Llama 3...");
      const scriptRes = await processAI(
        contentToProcess,
        selectedMode === "duo" ? "podcast_script" : "summary"
      );

      // Passo 2: TTS
      setStep("Sintetizando vozes com edge-tts...");
      const voice = selectedMode === "duo" ? "pt-BR-AntonioNeural" : "pt-BR-FranciscaNeural";
      const audioRes = await generateAudio(scriptRes.result, voice);

      const newAudio: AudioAsset = {
        id: crypto.randomUUID(),
        title:
          selectedMode === "duo"
            ? `Podcast Duo — ${documents[0]?.title || "Conteudo"}`
            : `Aula Professor — ${documents[0]?.title || "Conteudo"}`,
        type: selectedMode === "duo" ? "podcast_duo" : "professor_solo",
        local_path: audioRes.local_path,
        created_at: new Date().toISOString(),
      };

      addAudio(newAudio);
      setCurrentAudio(newAudio);
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Erro ao gerar podcast.");
    } finally {
      setIsGenerating(false);
      setStep("");
    }
  };

  if (!hasContent) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500">
        <Headphones className="w-14 h-14 mb-4 opacity-20" />
        <p className="text-lg font-medium">Nenhum conteudo disponivel</p>
        <p className="text-sm mt-2 opacity-60">Importe um PDF ou YouTube primeiro.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Podcasts & Aulas em Audio</h2>
        <p className="text-slate-400 text-sm">
          A IA converte seu material em audio de alta qualidade com vozes neurais.
        </p>
      </div>

      {/* Modo de geracao */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 max-w-xl">
        <button
          onClick={() => setSelectedMode("duo")}
          className={`glass p-5 rounded-2xl text-left transition-all ${
            selectedMode === "duo" ? "border-brand-purple ring-1 ring-brand-purple" : "hover:bg-slate-800/40"
          }`}
        >
          <Users className="w-6 h-6 text-brand-purple mb-3" />
          <h3 className="font-semibold text-white mb-1">Podcast Duo</h3>
          <p className="text-slate-500 text-xs">Antonio + Francisca debatem o conteudo de forma didatica.</p>
        </button>

        <button
          onClick={() => setSelectedMode("solo")}
          className={`glass p-5 rounded-2xl text-left transition-all ${
            selectedMode === "solo" ? "border-brand-blue ring-1 ring-brand-blue" : "hover:bg-slate-800/40"
          }`}
        >
          <Mic className="w-6 h-6 text-brand-blue mb-3" />
          <h3 className="font-semibold text-white mb-1">Aula Professor</h3>
          <p className="text-slate-500 text-xs">Francisca explica o conteudo de forma clara e direta.</p>
        </button>
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-center gap-2 text-red-400 text-sm bg-red-900/20 border border-red-800 rounded-lg px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      <button
        onClick={handleGenerate}
        disabled={isGenerating}
        className="self-start flex items-center gap-3 bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-90 disabled:opacity-60 text-white px-8 py-3 rounded-xl font-medium transition-all shadow-lg animate-border-glow mb-8"
      >
        {isGenerating ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> {step}</>
        ) : (
          <><Sparkles className="w-5 h-5" /> Gerar {selectedMode === "duo" ? "Podcast Duo" : "Aula"}</>
        )}
      </button>

      {/* Lista de audios gerados */}
      {audios.length > 0 && (
        <div>
          <h3 className="text-slate-400 text-sm font-medium mb-3">Audios Gerados</h3>
          <div className="space-y-3">
            {audios.map((audio) => (
              <div
                key={audio.id}
                className="glass flex items-center gap-4 p-4 rounded-xl hover:bg-slate-800/40 transition-all cursor-pointer"
                onClick={() => setCurrentAudio(audio)}
              >
                <div className="bg-slate-800 p-3 rounded-full">
                  {audio.type === "podcast_duo" ? (
                    <Users className="w-5 h-5 text-brand-purple" />
                  ) : (
                    <Mic className="w-5 h-5 text-brand-blue" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{audio.title}</p>
                  <p className="text-slate-500 text-xs mt-0.5">
                    {new Date(audio.created_at).toLocaleString("pt-BR")}
                  </p>
                </div>
                <button className="p-2 rounded-full bg-brand-purple/20 hover:bg-brand-purple/40 transition-colors">
                  <Play className="w-4 h-4 text-brand-purple fill-brand-purple" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
