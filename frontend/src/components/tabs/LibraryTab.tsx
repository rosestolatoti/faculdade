"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Loader2, Sparkles, ChevronLeft, ChevronRight, RotateCcw, AlertCircle } from "lucide-react";
import { processAI } from "@/lib/api";
import { useDocumentStore, useFlashcardStore } from "@/stores";
import type { Flashcard } from "@/types/api";

export default function LibraryTab() {
  const [activeView, setActiveView] = useState<"summary" | "flashcards">("summary");
  const [summary, setSummary] = useState("");
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { currentContent, documents } = useDocumentStore();
  const { flashcards, currentIndex, isFlipped, isGenerating, setFlashcards, nextCard, prevCard, flipCard, setIsGenerating } =
    useFlashcardStore();

  const hasContent = !!currentContent || documents.length > 0;
  const contentToProcess = currentContent || documents[0]?.content || "";

  const generateSummary = async () => {
    if (!contentToProcess) return;
    setIsGeneratingSummary(true);
    setErrorMsg("");
    try {
      const res = await processAI(contentToProcess, "summary");
      setSummary(res.result);
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Erro ao gerar resumo.");
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const generateFlashcards = async () => {
    if (!contentToProcess) return;
    setIsGenerating(true);
    setErrorMsg("");
    try {
      const res = await processAI(contentToProcess, "flashcards");
      // Tenta parsear JSON; fallback para array simples
      let cards: Flashcard[] = [];
      try {
        cards = JSON.parse(res.result);
      } catch {
        // Se nao for JSON valido, cria um card com o texto bruto
        cards = [{ pergunta: "Conteudo gerado", resposta: res.result }];
      }
      setFlashcards(cards);
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Erro ao gerar flashcards.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!hasContent) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500">
        <BookOpen className="w-14 h-14 mb-4 opacity-20" />
        <p className="text-lg font-medium">Nenhum documento importado ainda</p>
        <p className="text-sm mt-2 opacity-60">Va para "Ingesta de Dados" e faca upload de um PDF ou YouTube.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Tabs internas */}
      <div className="flex gap-2 mb-6">
        {(["summary", "flashcards"] as const).map((view) => (
          <button
            key={view}
            onClick={() => setActiveView(view)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeView === view
                ? "bg-brand-purple text-white shadow-lg"
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            {view === "summary" ? "Resumo IA" : "Flashcards"}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-center gap-2 text-red-400 text-sm bg-red-900/20 border border-red-800 rounded-lg px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* ── Summary ──────────────────────────────────────────────────────── */}
      {activeView === "summary" && (
        <div className="flex-1 flex flex-col min-h-0">
          {!summary && (
            <button
              onClick={generateSummary}
              disabled={isGeneratingSummary}
              className="self-start flex items-center gap-2 bg-brand-blue hover:bg-brand-blue/80 disabled:opacity-60 text-white px-5 py-2 rounded-lg text-sm transition-colors mb-6"
            >
              {isGeneratingSummary ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {isGeneratingSummary ? "Gerando resumo..." : "Gerar Resumo com IA"}
            </button>
          )}

          {isGeneratingSummary && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="w-10 h-10 animate-spin text-brand-blue mx-auto mb-4" />
                <p className="text-slate-400">IA processando o conteudo...</p>
              </div>
            </div>
          )}

          {summary && !isGeneratingSummary && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-400 text-sm">{documents[0]?.title || "Documento"}</span>
                <button
                  onClick={() => { setSummary(""); generateSummary(); }}
                  className="flex items-center gap-1 text-slate-500 hover:text-slate-300 text-xs transition-colors"
                >
                  <RotateCcw className="w-3 h-3" /> Regenerar
                </button>
              </div>
              {/* Resumo em prose — carregamento dinamico do react-markdown */}
              <SummaryContent content={summary} />
            </div>
          )}
        </div>
      )}

      {/* ── Flashcards ───────────────────────────────────────────────────── */}
      {activeView === "flashcards" && (
        <div className="flex-1 flex flex-col items-center">
          {flashcards.length === 0 ? (
            <div className="mt-8 flex flex-col items-center">
              <button
                onClick={generateFlashcards}
                disabled={isGenerating}
                className="flex items-center gap-2 bg-brand-purple hover:bg-brand-purple/80 disabled:opacity-60 text-white px-6 py-3 rounded-xl text-sm font-medium transition-colors shadow-lg animate-border-glow"
              >
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {isGenerating ? "Gerando flashcards..." : "Gerar Flashcards com IA"}
              </button>
              {isGenerating && (
                <p className="text-slate-500 text-sm mt-6">Llama 3 criando suas fichas de estudo...</p>
              )}
            </div>
          ) : (
            <div className="w-full max-w-lg mt-4">
              {/* Contador */}
              <div className="flex items-center justify-between mb-4 text-slate-500 text-sm">
                <span>Cartao {currentIndex + 1} de {flashcards.length}</span>
                <button
                  onClick={generateFlashcards}
                  disabled={isGenerating}
                  className="flex items-center gap-1 hover:text-slate-300 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" /> Regerar
                </button>
              </div>

              {/* Cartao com flip animation */}
              <div
                className="relative cursor-pointer"
                style={{ perspective: 1000 }}
                onClick={flipCard}
              >
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.45, type: "spring", stiffness: 100 }}
                  style={{ transformStyle: "preserve-3d", position: "relative", minHeight: 220 }}
                >
                  {/* Frente */}
                  <div
                    className="glass-panel p-8 absolute inset-0 flex flex-col items-center justify-center rounded-2xl"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <span className="text-brand-blue text-xs font-bold uppercase tracking-widest mb-4">Pergunta</span>
                    <p className="text-white text-lg font-medium text-center leading-relaxed">
                      {flashcards[currentIndex]?.pergunta}
                    </p>
                    <p className="text-slate-500 text-xs mt-6">Clique para ver a resposta</p>
                  </div>

                  {/* Verso */}
                  <div
                    className="glass-panel p-8 absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-brand-purple/10 border-brand-purple/20"
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  >
                    <span className="text-brand-purple text-xs font-bold uppercase tracking-widest mb-4">Resposta</span>
                    <p className="text-white text-base text-center leading-relaxed">
                      {flashcards[currentIndex]?.resposta}
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* Navegacao */}
              <div className="flex items-center justify-center gap-4 mt-6">
                <button
                  onClick={prevCard}
                  disabled={currentIndex === 0}
                  className="p-3 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-30 transition-all"
                >
                  <ChevronLeft className="w-5 h-5 text-white" />
                </button>

                {/* Indicadores */}
                <div className="flex gap-1.5">
                  {flashcards.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        i === currentIndex ? "w-5 bg-brand-purple" : "w-1.5 bg-slate-700"
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={nextCard}
                  disabled={currentIndex === flashcards.length - 1}
                  className="p-3 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-30 transition-all"
                >
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Componente interno para renderizar Markdown sem quebrar SSR
function SummaryContent({ content }: { content: string }) {
  return (
    <div className="flex-1 overflow-y-auto glass-panel p-6 rounded-2xl prose prose-invert prose-slate max-w-none prose-headings:text-white prose-a:text-brand-blue">
      <pre className="whitespace-pre-wrap font-sans text-slate-300 text-sm leading-relaxed">{content}</pre>
    </div>
  );
}
