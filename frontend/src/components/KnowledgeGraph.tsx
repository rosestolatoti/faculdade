"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";

// dynamic import with ssr: false is required to prevent SSR issues with ForceGraph3D
const ForceGraph3D = dynamic(() => import("react-force-graph-3d"), { ssr: false });

export default function KnowledgeGraph() {
    const [mounted, setMounted] = useState(false);
    const fgRef = useRef<any>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Mock data representing a learning tree (AI, Python, Math)
    const gData = {
        nodes: [
            { id: "Lógica de Programação", group: 1, val: 20 },
            { id: "Algoritmos C/Pascal", group: 1, val: 15 },
            { id: "Python Basics", group: 2, val: 20 },
            { id: "Pandas/Numpy", group: 2, val: 15 },
            { id: "Estatística p/ Devs", group: 3, val: 20 },
            { id: "Machine Learning Core", group: 4, val: 25 },
            { id: "Redes Neurais", group: 4, val: 15 }
        ],
        links: [
            { source: "Lógica de Programação", target: "Algoritmos C/Pascal" },
            { source: "Lógica de Programação", target: "Python Basics" },
            { source: "Python Basics", target: "Pandas/Numpy" },
            { source: "Estatística p/ Devs", target: "Machine Learning Core" },
            { source: "Pandas/Numpy", target: "Machine Learning Core" },
            { source: "Machine Learning Core", target: "Redes Neurais" }
        ]
    };

    const handleClick = useCallback((node: any) => {
        if (fgRef.current) {
            // Aim at node from outside it
            const distance = 40;
            const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z);

            fgRef.current.cameraPosition(
                { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio }, // new position
                node, // lookAt ({ x, y, z })
                3000  // ms transition duration
            );
        }
    }, [fgRef]);

    if (!mounted) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                <Sparkles className="w-8 h-8 animate-pulse mb-4 text-brand-purple" />
                <p>Carregando Grafo 3D...</p>
            </div>
        );
    }

    return (
        <div className="w-full h-full rounded-2xl overflow-hidden glass-panel border border-slate-700/50 shadow-2xl relative">
            <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur-sm px-4 py-2 rounded-lg border border-slate-700">
                <h3 className="text-white font-medium text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-blue" />
                    Árvore de Conhecimento 3D
                </h3>
                <p className="text-slate-400 text-xs mt-1">Navegue pelas conexões entre os arquivos da plataforma</p>
            </div>
            <ForceGraph3D
                ref={fgRef}
                graphData={gData}
                nodeLabel="id"
                nodeAutoColorBy="group"
                onNodeClick={handleClick}
                backgroundColor="#0f172a"
                linkWidth={1.5}
                linkOpacity={0.2}
            />
        </div>
    );
}
