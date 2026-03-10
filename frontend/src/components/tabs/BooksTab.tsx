"use client";

import { useState, useRef } from "react";
import { BookOpen, Plus, Trash2, Upload, X, Star, CheckCircle, BookMarked, Eye, Brain, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useBookStore, useGraphStore, type Book } from "@/stores";
import { uploadPDF, processAI } from "@/lib/api";
import { useDocumentStore } from "@/stores";
import type { IngestedDocument } from "@/types/api";

const CATEGORY_LABELS: Record<Book["category"], { label: string; color: string }> = {
  ml:        { label: "Machine Learning", color: "#8b5cf6" },
  data:      { label: "Data Science",     color: "#06b6d4" },
  python:    { label: "Python",           color: "#f59e0b" },
  math:      { label: "Matemática",       color: "#10b981" },
  algorithm: { label: "Algoritmos",       color: "#3b82f6" },
  stats:     { label: "Estatística",      color: "#ec4899" },
  dl:        { label: "Deep Learning",    color: "#f97316" },
  other:     { label: "Outros",           color: "#94a3b8" },
};

const STATUS_CONFIG = {
  unread:  { label: "A Ler",   color: "#94a3b8", icon: BookOpen },
  reading: { label: "Lendo",   color: "#3b82f6", icon: Eye },
  done:    { label: "Lido",    color: "#10b981", icon: CheckCircle },
};

export default function BooksTab() {
  const { books, addBook, removeBook, setStatus } = useBookStore();
  const { addNode, addLink, nodes } = useGraphStore();
  const { addDocument } = useDocumentStore();

  const [showAdd, setShowAdd] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMsg, setProcessingMsg] = useState("");
  const [filter, setFilter] = useState<Book["status"] | "all">("all");
  const [catFilter, setCatFilter] = useState<Book["category"] | "all">("all");
  const [form, setForm] = useState({
    title: "", author: "", language: "pt" as Book["language"],
    category: "ml" as Book["category"], tags: "",
    pages: "", year: "", notes: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleAdd = async () => {
    if (!form.title.trim()) return;
    const id = crypto.randomUUID();
    const book: Book = {
      id, title: form.title, author: form.author,
      language: form.language, category: form.category,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      pages: parseInt(form.pages) || undefined,
      year: parseInt(form.year) || undefined,
      status: "unread", notes: form.notes,
      added_at: new Date().toISOString(),
    };

    // Se PDF selecionado, ingere e processa
    if (selectedFile) {
      setIsProcessing(true);
      setProcessingMsg(`Extraindo "${selectedFile.name}"...`);
      try {
        const data = await uploadPDF(selectedFile);
        const doc: IngestedDocument = {
          id: crypto.randomUUID(), title: form.title,
          type: "pdf", content: data.content,
          created_at: new Date().toISOString(),
        };
        addDocument(doc);
        book.file_path = selectedFile.name;
        setProcessingMsg("Indexando para o grafo...");
      } catch {
        // Continua mesmo sem PDF processado
      } finally {
        setIsProcessing(false);
        setProcessingMsg("");
      }
    }

    addBook(book);

    // Adiciona nó ao grafo
    addNode({
      id: `book-${id}`,
      label: form.title.slice(0, 30),
      category: "book",
      tags: [...book.tags, form.language === "en" ? "inglês" : "português"],
      importance: 8,
    });
    const related = nodes.find((n) => n.category === form.category);
    if (related) addLink({ source: related.id, target: `book-${id}`, strength: 0.75 });

    setForm({ title: "", author: "", language: "pt", category: "ml", tags: "", pages: "", year: "", notes: "" });
    setSelectedFile(null);
    setShowAdd(false);
  };

  const filtered = books
    .filter((b) => filter === "all" || b.status === filter)
    .filter((b) => catFilter === "all" || b.category === catFilter);

  const stats = {
    total: books.length,
    reading: books.filter((b) => b.status === "reading").length,
    done: books.filter((b) => b.status === "done").length,
    pt: books.filter((b) => b.language === "pt").length,
    en: books.filter((b) => b.language === "en").length,
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Biblioteca de Livros</h2>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
            {stats.total} livros · {stats.reading} lendo · {stats.done} concluídos · {stats.pt} pt-BR / {stats.en} en
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105"
          style={{ background: "linear-gradient(135deg,#10b981,#3b82f6)", color: "#fff" }}
        >
          <Plus className="w-4 h-4" /> Adicionar Livro
        </button>
      </div>

      {/* Stats rápidos */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {Object.entries(STATUS_CONFIG).map(([k, v]) => {
          const count = books.filter((b) => b.status === k).length;
          const Icon = v.icon;
          return (
            <button
              key={k}
              onClick={() => setFilter(filter === k ? "all" : k as Book["status"])}
              className="glass p-3 flex items-center gap-3 rounded-xl transition-all hover:scale-105"
              style={{ border: filter === k ? `1px solid ${v.color}` : undefined }}
            >
              <Icon className="w-5 h-5" style={{ color: v.color }} />
              <div className="text-left">
                <p className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{count}</p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>{v.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filtros de categoria */}
      <div className="flex gap-2 mb-5 flex-wrap">
        <button
          onClick={() => setCatFilter("all")}
          className="px-3 py-1 rounded-lg text-xs font-medium transition-all"
          style={{ background: catFilter === "all" ? "#3b82f6" : "var(--bg-glass)", color: catFilter === "all" ? "#fff" : "var(--text-secondary)" }}
        >
          Todas
        </button>
        {Object.entries(CATEGORY_LABELS).map(([k, v]) => {
          const count = books.filter((b) => b.category === k).length;
          if (count === 0) return null;
          return (
            <button key={k} onClick={() => setCatFilter(catFilter === k ? "all" : k as Book["category"])}
              className="px-3 py-1 rounded-lg text-xs font-medium transition-all"
              style={{ background: catFilter === k ? v.color : "var(--bg-glass)", color: catFilter === k ? "#fff" : "var(--text-secondary)" }}
            >
              {v.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Lista */}
      {filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center" style={{ color: "var(--text-muted)" }}>
          <BookOpen className="w-14 h-14 mb-4 opacity-20" />
          <p className="text-lg font-medium">Biblioteca vazia</p>
          <p className="text-sm mt-2 opacity-70">Adicione livros técnicos sobre ML, Python, Estatística e mais.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          <AnimatePresence>
            {filtered.map((book) => {
              const cat = CATEGORY_LABELS[book.category];
              const status = STATUS_CONFIG[book.status];
              const StatusIcon = status.icon;
              return (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="glass p-4 flex items-start gap-4 group hover:scale-[1.005] transition-transform"
                >
                  {/* Capa sintética */}
                  <div
                    className="w-10 h-14 rounded-lg shrink-0 flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: `linear-gradient(135deg, ${cat.color}cc, ${cat.color}44)` }}
                  >
                    <BookMarked className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-sm leading-tight" style={{ color: "var(--text-primary)" }}>
                          {book.title}
                        </p>
                        {book.author && (
                          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{book.author}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: `${cat.color}18`, color: cat.color }}>
                          {cat.label}
                        </span>
                        <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: book.language === "en" ? "#3b82f610" : "#10b98110", color: book.language === "en" ? "#60a5fa" : "#34d399" }}>
                          {book.language === "en" ? "EN" : "PT"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-2">
                      {/* Status dropdown */}
                      <div className="flex gap-1">
                        {Object.entries(STATUS_CONFIG).map(([k, v]) => {
                          const SIcon = v.icon;
                          return (
                            <button
                              key={k}
                              onClick={() => setStatus(book.id, k as Book["status"])}
                              title={v.label}
                              className="p-1 rounded transition-all"
                              style={{ opacity: book.status === k ? 1 : 0.3, color: v.color }}
                            >
                              <SIcon className="w-3.5 h-3.5" />
                            </button>
                          );
                        })}
                      </div>
                      {book.pages && (
                        <span className="text-xs" style={{ color: "var(--text-muted)" }}>{book.pages} págs</span>
                      )}
                      {book.year && (
                        <span className="text-xs" style={{ color: "var(--text-muted)" }}>{book.year}</span>
                      )}
                    </div>

                    {book.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {book.tags.map((t) => (
                          <span key={t} className="text-xs px-1.5 py-0.5 rounded" style={{ background: "var(--bg-glass)", color: "var(--text-muted)" }}>
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => removeBook(book.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg"
                    style={{ color: "#ef4444" }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="glass-panel p-6 w-full max-w-lg space-y-3 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>Adicionar Livro</h3>
                <button onClick={() => setShowAdd(false)} style={{ color: "var(--text-muted)" }}><X className="w-5 h-5" /></button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Título *</label>
                  <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="Python for Data Analysis" className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none"
                    style={{ background: "var(--bg-glass)", borderColor: "var(--border-medium)", color: "var(--text-primary)" } as React.CSSProperties} />
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Autor</label>
                  <input value={form.author} onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                    placeholder="Wes McKinney" className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none"
                    style={{ background: "var(--bg-glass)", borderColor: "var(--border-medium)", color: "var(--text-primary)" } as React.CSSProperties} />
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Idioma</label>
                  <select value={form.language} onChange={(e) => setForm((f) => ({ ...f, language: e.target.value as Book["language"] }))}
                    className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none"
                    style={{ background: "var(--bg-glass)", borderColor: "var(--border-medium)", color: "var(--text-primary)" }}>
                    <option value="pt">Português</option>
                    <option value="en">English</option>
                    <option value="other">Outro</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Categoria</label>
                  <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as Book["category"] }))}
                    className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none"
                    style={{ background: "var(--bg-glass)", borderColor: "var(--border-medium)", color: "var(--text-primary)" }}>
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Páginas</label>
                  <input type="number" value={form.pages} onChange={(e) => setForm((f) => ({ ...f, pages: e.target.value }))}
                    placeholder="480" className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none"
                    style={{ background: "var(--bg-glass)", borderColor: "var(--border-medium)", color: "var(--text-primary)" } as React.CSSProperties} />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Tags (vírgula)</label>
                  <input value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                    placeholder="numpy, pandas, visualização" className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none"
                    style={{ background: "var(--bg-glass)", borderColor: "var(--border-medium)", color: "var(--text-primary)" } as React.CSSProperties} />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Notas</label>
                  <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    rows={2} placeholder="Por que estou lendo este livro..."
                    className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none resize-none"
                    style={{ background: "var(--bg-glass)", borderColor: "var(--border-medium)", color: "var(--text-primary)" } as React.CSSProperties} />
                </div>
              </div>

              {/* Upload PDF */}
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>PDF do livro (opcional — será ingerido pela IA)</label>
                <div
                  onClick={() => fileRef.current?.click()}
                  className="glass p-3 rounded-lg flex items-center gap-3 cursor-pointer hover:scale-[1.01] transition-transform"
                >
                  <Upload className="w-4 h-4" style={{ color: "#8b5cf6" }} />
                  <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
                    {selectedFile ? selectedFile.name : "Clique para selecionar o PDF"}
                  </span>
                </div>
                <input ref={fileRef} type="file" accept=".pdf" className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)} />
              </div>

              <button
                onClick={handleAdd}
                disabled={!form.title.trim() || isProcessing}
                className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg,#10b981,#3b82f6)", color: "#fff" }}
              >
                {isProcessing ? <><Brain className="w-4 h-4 animate-pulse" /> {processingMsg}</> : "Salvar Livro + Adicionar ao Grafo"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
