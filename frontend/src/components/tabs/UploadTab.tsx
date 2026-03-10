"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, FileText, Youtube, Sparkles, Plus, CheckCircle, AlertCircle, Loader2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { uploadPDF, extractYouTube, processAI } from "@/lib/api";
import { useDocumentStore } from "@/stores";
import type { IngestedDocument } from "@/types/api";

const ACCEPTED_TYPES = ["application/pdf"];

export default function UploadTab() {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [quickText, setQuickText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { isLoading, loadingMessage, setLoading, setError, addDocument, setCurrentContent } = useDocumentStore();

  const showToast = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  // ── Upload PDF ──────────────────────────────────────────────────────────
  const handlePDFUpload = useCallback(async (file: File) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      showToast("error", "Apenas PDFs sao aceitos.");
      return;
    }
    setLoading(true, `Processando ${file.name}...`);
    try {
      const data = await uploadPDF(file, () => {});
      const doc: IngestedDocument = {
        id: crypto.randomUUID(),
        title: data.filename,
        type: "pdf",
        content: data.content,
        created_at: new Date().toISOString(),
      };
      addDocument(doc);
      setCurrentContent(data.content);
      showToast("success", `${file.name} importado! ${data.total_pages} paginas, ${data.char_count.toLocaleString()} caracteres.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao fazer upload do PDF.";
      showToast("error", msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, addDocument, setCurrentContent, setError]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handlePDFUpload(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handlePDFUpload(file);
  };

  // ── YouTube ────────────────────────────────────────────────────────────
  const handleYoutube = async () => {
    if (!youtubeUrl.trim()) return;
    setLoading(true, "Extraindo conteudo do YouTube...");
    try {
      const data = await extractYouTube(youtubeUrl.trim());
      const doc: IngestedDocument = {
        id: crypto.randomUUID(),
        title: data.title,
        type: "youtube",
        content: data.content,
        created_at: new Date().toISOString(),
      };
      addDocument(doc);
      setCurrentContent(data.content);
      setYoutubeUrl("");
      showToast(
        "success",
        `"${data.title}" extraido! ${data.has_transcript ? "Transcricao completa." : "Usando descricao."}`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao extrair YouTube.";
      showToast("error", msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Texto rapido ────────────────────────────────────────────────────────
  const handleQuickText = async () => {
    if (!quickText.trim()) return;
    setLoading(true, "Gerando flashcards e resumo...");
    try {
      const data = await processAI(quickText.trim(), "summary");
      const doc: IngestedDocument = {
        id: crypto.randomUUID(),
        title: `Texto rapido — ${new Date().toLocaleTimeString("pt-BR")}`,
        type: "text",
        content: quickText.trim(),
        created_at: new Date().toISOString(),
      };
      addDocument(doc);
      setCurrentContent(data.result);
      setQuickText("");
      showToast("success", "Resumo gerado! Acesse 'Resumos & Fichas'.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao processar texto.";
      showToast("error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center">
      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl border ${
              toast.type === "success"
                ? "bg-emerald-900/90 border-emerald-700 text-emerald-100"
                : "bg-red-900/90 border-red-700 text-red-100"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            <span className="text-sm">{toast.msg}</span>
            <button onClick={() => setToast(null)}>
              <X className="w-4 h-4 opacity-60 hover:opacity-100" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center mb-10 max-w-2xl">
        <h2 className="text-3xl font-bold mb-4 text-white">Alimente seu Cerebro Artificial</h2>
        <p className="text-slate-400 text-lg">
          Faca upload de PDFs, cole textos ou forneça links do YouTube para gerar resumos, mapas e podcasts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        {/* Dropzone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`glass border-dashed cursor-pointer p-12 flex flex-col items-center justify-center hover:bg-slate-800/40 transition-all group ${
            isDragging ? "border-brand-blue scale-[1.02] bg-slate-800/50" : "animate-border-glow"
          } ${isLoading ? "pointer-events-none opacity-60" : ""}`}
        >
          <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={onFileChange} />
          <div className="bg-slate-800 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
            {isLoading ? (
              <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
            ) : (
              <FileText className="w-8 h-8 text-brand-blue" />
            )}
          </div>
          <h3 className="text-lg font-medium text-slate-200 mb-2">
            {isLoading ? loadingMessage : "Arraste seus PDFs aqui"}
          </h3>
          <p className="text-slate-500 text-sm text-center">
            {isLoading
              ? "Aguarde enquanto processamos..."
              : "Ou clique para selecionar. Suporta ate 50MB."}
          </p>
        </div>

        {/* YouTube */}
        <div className="glass p-8 flex flex-col justify-center space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Youtube className="w-6 h-6 text-red-500" />
              <h3 className="text-lg font-medium text-slate-200">YouTube Extractor</h3>
            </div>
            <p className="text-slate-500 text-sm">
              Cole a URL de uma aula. A IA transcreve e gera material de estudo automaticamente.
            </p>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleYoutube()}
              placeholder="https://youtube.com/watch?v=..."
              disabled={isLoading}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple text-white transition-all disabled:opacity-50"
            />
            <button
              onClick={handleYoutube}
              disabled={isLoading || !youtubeUrl.trim()}
              className="bg-brand-purple hover:bg-brand-purple/80 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Texto rapido */}
      <div className="mt-8 w-full max-w-4xl glass p-6">
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-slate-300 font-medium">Resumo e Flashcards Rapidos</h3>
        </div>
        <textarea
          rows={4}
          value={quickText}
          onChange={(e) => setQuickText(e.target.value)}
          disabled={isLoading}
          className="w-full bg-slate-900/50 border border-slate-700/50 rounded-lg p-4 text-sm focus:outline-none focus:border-brand-blue resize-none text-slate-300 disabled:opacity-50"
          placeholder="Cole textos enormes aqui para criar fichas de estudo e resumo automaticamente..."
        />
        <div className="flex justify-end mt-3">
          <button
            onClick={handleQuickText}
            disabled={isLoading || !quickText.trim()}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-300 border border-slate-600 px-4 py-2 rounded-lg text-sm transition-colors"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Processar com IA
          </button>
        </div>
      </div>
    </div>
  );
}
