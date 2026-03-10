"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import { Brain, Zap, X, Tag, Link2, Plus } from "lucide-react";
import { useGraphStore, useDocumentStore, type GraphNode } from "@/stores";

const ForceGraph3D = dynamic(() => import("react-force-graph-3d"), { ssr: false });

// Paleta de cores por categoria — estilo sinapse neural
const CATEGORY_CONFIG: Record<string, { color: string; emissive: string; label: string }> = {
  concept:  { color: "#3b82f6", emissive: "#1d4ed8", label: "Conceito" },
  python:   { color: "#f59e0b", emissive: "#d97706", label: "Python" },
  math:     { color: "#10b981", emissive: "#059669", label: "Matemática" },
  ml:       { color: "#8b5cf6", emissive: "#7c3aed", label: "ML / IA" },
  pdf:      { color: "#ef4444", emissive: "#dc2626", label: "PDF" },
  youtube:  { color: "#ec4899", emissive: "#db2777", label: "YouTube" },
  text:     { color: "#06b6d4", emissive: "#0891b2", label: "Texto" },
  repo:     { color: "#f97316", emissive: "#ea580c", label: "GitHub" },
  book:     { color: "#a3e635", emissive: "#84cc16", label: "Livro" },
};

function getCategoryColor(category: string) {
  return CATEGORY_CONFIG[category]?.color ?? "#94a3b8";
}

interface NodeObject extends GraphNode {
  __threeObj?: unknown;
}

export default function KnowledgeGraph() {
  const [mounted, setMounted] = useState(false);
  const [nodeInfo, setNodeInfo] = useState<GraphNode | null>(null);
  const [showAddNode, setShowAddNode] = useState(false);
  const [newNodeLabel, setNewNodeLabel] = useState("");
  const [newNodeCat, setNewNodeCat] = useState<GraphNode["category"]>("concept");
  const fgRef = useRef<any>(null);

  const { nodes, links, selectedNode, setSelectedNode, addNode, addLink } = useGraphStore();
  const { documents } = useDocumentStore();

  // Sync documentos ingeridos → nós do grafo automaticamente
  useEffect(() => {
    documents.forEach((doc) => {
      addNode({
        id: `doc-${doc.id}`,
        label: doc.title.slice(0, 32),
        category: doc.type as GraphNode["category"],
        tags: ["importado"],
        importance: 6,
      });
    });
  }, [documents, addNode]);

  useEffect(() => {
    setMounted(true);
    // Aplica rotação inicial suave
    const timeout = setTimeout(() => {
      if (fgRef.current) {
        fgRef.current.cameraPosition({ x: 0, y: 0, z: 280 }, { x: 0, y: 0, z: 0 }, 1200);
      }
    }, 800);
    return () => clearTimeout(timeout);
  }, []);

  // Dados formatados para o force-graph
  const graphData = useMemo(() => ({
    nodes: nodes.map((n) => ({
      ...n,
      color: getCategoryColor(n.category),
      val: n.importance * 1.8,
    })),
    links: links.map((l) => ({
      ...l,
      color: "rgba(139,92,246,0.22)",
    })),
  }), [nodes, links]);

  // Click num nó → zoom + painel lateral
  const handleNodeClick = useCallback((node: NodeObject) => {
    setNodeInfo(node as GraphNode);
    setSelectedNode(node as GraphNode);
    if (fgRef.current) {
      const dist = 55;
      const ratio = 1 + dist / Math.hypot(node.x ?? 0, node.y ?? 0, node.z ?? 0);
      fgRef.current.cameraPosition(
        { x: (node.x ?? 0) * ratio, y: (node.y ?? 0) * ratio, z: (node.z ?? 0) * ratio },
        node,
        1800
      );
    }
  }, [setSelectedNode]);

  const handleAddNode = () => {
    if (!newNodeLabel.trim()) return;
    const id = `custom-${Date.now()}`;
    addNode({ id, label: newNodeLabel.trim(), category: newNodeCat, tags: [], importance: 6 });
    // Liga ao nó mais relacionado baseado na categoria
    const sameCategory = nodes.filter((n) => n.category === newNodeCat);
    if (sameCategory.length > 0) {
      addLink({ source: sameCategory[0].id, target: id, strength: 0.5 });
    }
    setNewNodeLabel("");
    setShowAddNode(false);
  };

  if (!mounted) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center" style={{ color: "var(--text-secondary)" }}>
        <Brain className="w-10 h-10 mb-4 animate-neural-pulse" style={{ color: "#8b5cf6" }} />
        <p className="text-sm">Inicializando Rede Neural...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden neural-glow" style={{ minHeight: 520 }}>

      {/* ── Legenda de categorias ────────────────────────────── */}
      <div className="absolute top-4 left-4 z-20 glass-panel px-4 py-3 space-y-2 max-w-[200px]">
        <div className="flex items-center gap-2 mb-1">
          <Brain className="w-4 h-4" style={{ color: "#8b5cf6" }} />
          <span className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>Rede Neural</span>
        </div>
        {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: cfg.color, boxShadow: `0 0 6px ${cfg.color}` }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>{cfg.label}</span>
          </div>
        ))}
      </div>

      {/* ── Contador de nós ─────────────────────────────────── */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <div className="glass-panel px-3 py-1.5 flex items-center gap-2">
          <Zap className="w-3.5 h-3.5" style={{ color: "#f59e0b" }} />
          <span className="text-xs font-mono" style={{ color: "var(--text-secondary)" }}>
            {nodes.length} nós · {links.length} sinapses
          </span>
        </div>
        <button
          onClick={() => setShowAddNode(true)}
          className="glass-panel px-3 py-1.5 flex items-center gap-1.5 hover:scale-105 transition-transform"
          style={{ color: "#8b5cf6" }}
          title="Adicionar nó"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="text-xs font-medium">Nó</span>
        </button>
      </div>

      {/* ── Painel de info do nó selecionado ────────────────── */}
      {nodeInfo && (
        <div className="absolute bottom-4 left-4 z-20 glass-panel p-4 max-w-xs">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div
                className="category-pill mb-2"
                style={{
                  background: `${getCategoryColor(nodeInfo.category)}20`,
                  color: getCategoryColor(nodeInfo.category),
                  border: `1px solid ${getCategoryColor(nodeInfo.category)}40`,
                }}
              >
                {CATEGORY_CONFIG[nodeInfo.category]?.label ?? nodeInfo.category}
              </div>
              <h3 className="font-bold text-sm leading-tight" style={{ color: "var(--text-primary)" }}>
                {nodeInfo.label}
              </h3>
            </div>
            <button onClick={() => setNodeInfo(null)} style={{ color: "var(--text-muted)" }}>
              <X className="w-4 h-4" />
            </button>
          </div>
          {nodeInfo.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {nodeInfo.tags.map((t) => (
                <span key={t} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--bg-glass)", color: "var(--text-muted)" }}>
                  #{t}
                </span>
              ))}
            </div>
          )}
          <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
            Importância: {nodeInfo.importance}/10 · {links.filter((l) => l.source === nodeInfo.id || l.target === nodeInfo.id).length} conexões
          </p>
        </div>
      )}

      {/* ── Modal adicionar nó ───────────────────────────────── */}
      {showAddNode && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="glass-panel p-6 w-80 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold" style={{ color: "var(--text-primary)" }}>Novo Nó de Conhecimento</h3>
              <button onClick={() => setShowAddNode(false)} style={{ color: "var(--text-muted)" }}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              value={newNodeLabel}
              onChange={(e) => setNewNodeLabel(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddNode()}
              placeholder="Ex: Redes Convolucionais"
              autoFocus
              className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none focus:ring-1"
              style={{
                background: "var(--bg-glass)",
                borderColor: "var(--border-medium)",
                color: "var(--text-primary)",
                "--tw-ring-color": "#8b5cf6",
              } as React.CSSProperties}
            />
            <select
              value={newNodeCat}
              onChange={(e) => setNewNodeCat(e.target.value as GraphNode["category"])}
              className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none"
              style={{ background: "var(--bg-glass)", borderColor: "var(--border-medium)", color: "var(--text-primary)" }}
            >
              {Object.entries(CATEGORY_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <button
              onClick={handleAddNode}
              disabled={!newNodeLabel.trim()}
              className="w-full py-2 rounded-lg text-sm font-medium transition-opacity disabled:opacity-40"
              style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", color: "#fff" }}
            >
              Adicionar ao Grafo
            </button>
          </div>
        </div>
      )}

      {/* ── O Grafo 3D ──────────────────────────────────────── */}
      <ForceGraph3D
        ref={fgRef}
        graphData={graphData}
        nodeLabel="label"
        nodeColor={(node: any) => node.color}
        nodeVal={(node: any) => node.val}
        nodeOpacity={0.92}
        onNodeClick={handleNodeClick}
        backgroundColor="transparent"
        linkWidth={(link: any) => (link.strength ?? 0.5) * 2}
        linkOpacity={0.18}
        linkColor={() => "rgba(139,92,246,0.4)"}
        linkDirectionalParticles={2}
        linkDirectionalParticleWidth={(link: any) => (link.strength ?? 0.5) * 2.5}
        linkDirectionalParticleColor={() => "#8b5cf6"}
        linkDirectionalParticleSpeed={0.006}
        nodeThreeObjectExtend={false}
        enableNodeDrag={true}
        enableNavigationControls={true}
        showNavInfo={false}
        d3AlphaDecay={0.015}
        d3VelocityDecay={0.25}
        warmupTicks={80}
        cooldownTime={3000}
      />
    </div>
  );
}
