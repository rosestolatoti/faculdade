"use client";

import { useState } from "react";
import {
  Upload, FileText, Youtube, BrainCircuit, Headphones,
  Map as MapIcon, Library, CheckCircle, Sparkles, Plus
} from "lucide-react";
import { motion } from "framer-motion";
import KnowledgeGraph from "@/components/KnowledgeGraph";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("upload");

  return (
    <div className="min-h-screen p-6 grid grid-cols-12 gap-6 pb-24">
      {/* Sidebar - Menu */}
      <aside className="col-span-12 md:col-span-3 lg:col-span-2 space-y-4">
        <div className="flex items-center gap-3 mb-8 px-2">
          <BrainCircuit className="text-brand-purple w-8 h-8" />
          <h1 className="text-xl font-bold bg-gradient-to-r from-brand-blue to-brand-purple bg-clip-text text-transparent">
            AI Study Hub
          </h1>
        </div>

        <nav className="space-y-2">
          {[
            { id: "upload", label: "Ingestão de Dados", icon: Upload },
            { id: "graph", label: "Grafo 3D", icon: MapIcon },
            { id: "podcasts", label: "Podcasts & Aulas", icon: Headphones },
            { id: "library", label: "Resumos & Fichas", icon: Library },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                  ? "bg-slate-800 text-white shadow-lg border border-slate-700"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                  }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            )
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="col-span-12 md:col-span-9 lg:col-span-10 glass-panel p-8 relative overflow-hidden">
        {/* Efeito decorativo no background do painel principal */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-purple/10 rounded-full blur-3xl -z-10 transform translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-blue/10 rounded-full blur-3xl -z-10 transform -translate-x-1/2 translate-y-1/2 pointer-events-none" />

        {activeTab === "upload" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="h-full flex flex-col items-center justify-center">

            <div className="text-center mb-10 max-w-2xl">
              <h2 className="text-3xl font-bold mb-4 text-white">Alimente seu Cérebro Artificial</h2>
              <p className="text-slate-400 text-lg">Faça upload de PDFs, cole textos brutais ou forneça o link de uma aula do YouTube para gerar resumos, mapas mentais e podcasts exclusivos.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
              {/* Dropzone Area */}
              <div className="glass border-dashed animate-border-glow p-12 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-800/40 transition-colors group">
                <div className="bg-slate-800 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
                  <FileText className="w-8 h-8 text-brand-blue" />
                </div>
                <h3 className="text-lg font-medium text-slate-200 mb-2">Arraste seus PDFs aqui</h3>
                <p className="text-slate-500 text-sm text-center">Ou clique para procurar os arquivos no seu computador. Suporta até 50MB.</p>
              </div>

              {/* YouTube Link Input */}
              <div className="glass p-8 flex flex-col justify-center space-y-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Youtube className="w-6 h-6 text-red-500" />
                    <h3 className="text-lg font-medium text-slate-200">YouTube Extractor</h3>
                  </div>
                  <p className="text-slate-500 text-sm">Cole a URL de vídeo-aulas. A IA irá transcrever o vídeo e gerar material de estudo automaticamente.</p>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://youtube.com/watch?v=..."
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple text-white transition-all"
                  />
                  <button className="bg-brand-purple hover:bg-brand-purple/80 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Area para Colar Texto Rapido */}
            <div className="mt-8 w-full max-w-4xl glass p-6">
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-slate-300 font-medium">Flashcards e Resumo Rápido</h3>
              </div>
              <textarea
                rows={4}
                className="w-full bg-slate-900/50 border border-slate-700/50 rounded-lg p-4 text-sm focus:outline-none focus:border-brand-blue resize-none text-slate-300"
                placeholder="Selecione, copie e cole textos enormes aqui para que eu os mastigue e crie fichas de estudo..."
              ></textarea>
              <div className="flex justify-end mt-3">
                <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 px-4 py-2 rounded-lg text-sm transition-colors">
                  <Plus className="w-4 h-4" />
                  Adicionar ao Banco de Dados
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab Graph (Grafo 3D) */}
        {activeTab === "graph" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full w-full">
            <KnowledgeGraph />
          </motion.div>
        )}

        {/* Placeholder para as outras Tabs */}
        {(activeTab !== "upload" && activeTab !== "graph") && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex items-center justify-center text-slate-500">
            <div className="text-center">
              <Sparkles className="w-12 h-12 mb-4 mx-auto opacity-20" />
              <p className="text-lg font-medium">Área em construção ({activeTab})</p>
              <p className="text-sm mt-2 opacity-60">Esta feature requer dados ingeridos para visualização.</p>
            </div>
          </motion.div>
        )}
      </main>

      {/* Global Bottom Audio Player (Always fixed) */}
      <div className="fixed bottom-0 left-0 right-0 h-20 glass border-t border-slate-800 flex items-center justify-between px-8 z-50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center">
            <Headphones className="text-brand-blue w-6 h-6" />
          </div>
          <div>
            <h4 className="text-slate-200 font-medium text-sm">Podcast Dev Sênior: Lógica de Programação</h4>
            <p className="text-slate-500 text-xs mt-1">Nenhum áudio tocando</p>
          </div>
        </div>

        <div className="flex items-center gap-8 flex-1 justify-center max-w-lg">
          {/* Mock Player Controls */}
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="w-1/3 h-full bg-gradient-to-r from-brand-blue to-brand-purple rounded-full"></div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-slate-400">
          <span className="text-xs">02:30 / 10:15</span>
        </div>
      </div>
    </div>
  );
}
