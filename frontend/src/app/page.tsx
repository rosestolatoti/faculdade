"use client";

import { useEffect, useState } from "react";
import {
  Upload, Map as MapIcon, Headphones, Library,
  Github, BookOpen, Sun, Moon, Brain,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useThemeStore } from "@/stores";

import KnowledgeGraph from "@/components/KnowledgeGraph";
import AudioPlayer    from "@/components/AudioPlayer";
import UploadTab      from "@/components/tabs/UploadTab";
import LibraryTab     from "@/components/tabs/LibraryTab";
import PodcastsTab    from "@/components/tabs/PodcastsTab";
import ReposTab       from "@/components/tabs/ReposTab";
import BooksTab       from "@/components/tabs/BooksTab";

type TabId = "upload" | "graph" | "podcasts" | "library" | "repos" | "books";

const NAV: { id: TabId; label: string; icon: React.ElementType; accent: string }[] = [
  { id: "upload",   label: "Ingestão",          icon: Upload,    accent: "#3b82f6" },
  { id: "graph",    label: "Grafo Neural",       icon: MapIcon,   accent: "#8b5cf6" },
  { id: "podcasts", label: "Podcasts",           icon: Headphones,accent: "#ec4899" },
  { id: "library",  label: "Resumos & Fichas",   icon: Library,   accent: "#06b6d4" },
  { id: "repos",    label: "Repositórios",       icon: Github,    accent: "#f97316" },
  { id: "books",    label: "Biblioteca",         icon: BookOpen,  accent: "#10b981" },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("graph");
  const { theme, toggleTheme, setTheme } = useThemeStore();

  // Aplica tema salvo na primeira renderização
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const isDark = theme === "dark";

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg-base)" }}>

      {/* ══ HEADER GLOBAL ═══════════════════════════════════════════════════ */}
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          background: "var(--bg-panel)",
          backdropFilter: "blur(20px) saturate(180%)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center justify-between gap-6">

          {/* Logo + Nome */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="relative">
              <Brain className="w-8 h-8" style={{ color: "#8b5cf6" }} />
              <span
                className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full animate-neural-pulse"
                style={{ background: "#8b5cf6", boxShadow: "0 0 8px #8b5cf6" }}
              />
            </div>
            <div>
              <h1
                className="name-shimmer font-black tracking-tight leading-none"
                style={{ fontSize: "clamp(1.1rem, 2vw, 1.45rem)", letterSpacing: "-0.03em" }}
              >
                FABIO ROSESTOLATO
              </h1>
              <p className="text-xs font-medium mt-0.5" style={{ color: "var(--text-muted)", letterSpacing: "0.12em" }}>
                AI STUDY HUB &nbsp;·&nbsp; MACHINE LEARNING
              </p>
            </div>
          </div>

          {/* Nav principal */}
          <nav className="flex items-center gap-1 flex-1 justify-center overflow-x-auto">
            {NAV.map(({ id, label, icon: Icon, accent }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
                  style={{
                    background: active ? `${accent}22` : "transparent",
                    color: active ? accent : "var(--text-muted)",
                    border: active ? `1px solid ${accent}44` : "1px solid transparent",
                    boxShadow: active ? `0 0 16px ${accent}18` : "none",
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Toggle Dark/Light */}
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 shrink-0"
            style={{
              background: "var(--bg-glass)",
              border: "1px solid var(--border-medium)",
              color: "var(--text-secondary)",
            }}
            title={isDark ? "Mudar para Light Mode" : "Mudar para Dark Mode"}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={isDark ? "moon" : "sun"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" style={{ color: "#f59e0b" }} />}
              </motion.div>
            </AnimatePresence>
            <span className="hidden md:inline text-xs">{isDark ? "Dark" : "Light"}</span>
          </button>
        </div>
      </header>

      {/* ══ CONTEÚDO PRINCIPAL ══════════════════════════════════════════════ */}
      <main className="flex-1 max-w-screen-2xl mx-auto w-full px-6 py-6 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            className={`glass-panel p-8 relative overflow-hidden ${activeTab === "graph" ? "min-h-[calc(100vh-12rem)]" : "min-h-[calc(100vh-12rem)]"}`}
          >
            {/* Efeitos decorativos de fundo */}
            <div
              className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-3xl -z-10 pointer-events-none"
              style={{ background: "rgba(139,92,246,0.06)", transform: "translate(40%, -40%)" }}
            />
            <div
              className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-3xl -z-10 pointer-events-none"
              style={{ background: "rgba(59,130,246,0.06)", transform: "translate(-40%, 40%)" }}
            />

            {activeTab === "upload"   && <UploadTab />}
            {activeTab === "graph"    && <KnowledgeGraph />}
            {activeTab === "podcasts" && <PodcastsTab />}
            {activeTab === "library"  && <LibraryTab />}
            {activeTab === "repos"    && <ReposTab />}
            {activeTab === "books"    && <BooksTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ══ PLAYER FIXO ════════════════════════════════════════════════════ */}
      <AudioPlayer />
    </div>
  );
}
