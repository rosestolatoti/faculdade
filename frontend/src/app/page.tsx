"use client";

import { useState } from "react";
import {
  Upload, Map as MapIcon, Headphones, Library, BrainCircuit,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import KnowledgeGraph from "@/components/KnowledgeGraph";
import UploadTab from "@/components/tabs/UploadTab";
import LibraryTab from "@/components/tabs/LibraryTab";
import PodcastsTab from "@/components/tabs/PodcastsTab";
import AudioPlayer from "@/components/AudioPlayer";

type TabId = "upload" | "graph" | "podcasts" | "library";

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Upload }[] = [
  { id: "upload",   label: "Ingestao de Dados",  icon: Upload    },
  { id: "graph",    label: "Grafo 3D",            icon: MapIcon   },
  { id: "podcasts", label: "Podcasts & Aulas",    icon: Headphones},
  { id: "library",  label: "Resumos & Fichas",    icon: Library   },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("upload");

  return (
    <div className="min-h-screen p-6 grid grid-cols-12 gap-6 pb-24">
      {/* Sidebar */}
      <aside className="col-span-12 md:col-span-3 lg:col-span-2 space-y-4">
        <div className="flex items-center gap-3 mb-8 px-2">
          <BrainCircuit className="text-brand-purple w-8 h-8" />
          <h1 className="text-xl font-bold bg-gradient-to-r from-brand-blue to-brand-purple bg-clip-text text-transparent">
            AI Study Hub
          </h1>
        </div>

        <nav className="space-y-2">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-slate-800 text-white shadow-lg border border-slate-700"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium text-sm">{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="col-span-12 md:col-span-9 lg:col-span-10 glass-panel p-8 relative overflow-hidden min-h-[80vh]">
        {/* Efeitos decorativos de fundo */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-purple/10 rounded-full blur-3xl -z-10 transform translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-blue/10 rounded-full blur-3xl -z-10 transform -translate-x-1/2 translate-y-1/2 pointer-events-none" />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {activeTab === "upload"   && <UploadTab />}
            {activeTab === "graph"    && <KnowledgeGraph />}
            {activeTab === "podcasts" && <PodcastsTab />}
            {activeTab === "library"  && <LibraryTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Player fixo */}
      <AudioPlayer />
    </div>
  );
}
