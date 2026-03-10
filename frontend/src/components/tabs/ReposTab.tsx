"use client";

import { useState } from "react";
import { Github, Plus, Trash2, ExternalLink, Tag, Star, X, AlertCircle, Code2, Database, Brain, Sigma } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRepoStore, useGraphStore, type GithubRepo } from "@/stores";

const CATEGORY_LABELS: Record<GithubRepo["category"], { label: string; icon: React.ElementType; color: string }> = {
  ml:     { label: "ML / IA",       icon: Brain,    color: "#8b5cf6" },
  data:   { label: "Data Science",  icon: Database, color: "#06b6d4" },
  python: { label: "Python",        icon: Code2,    color: "#f59e0b" },
  web:    { label: "Web",           icon: Code2,    color: "#3b82f6" },
  math:   { label: "Matemática",    icon: Sigma,    color: "#10b981" },
  other:  { label: "Outros",        icon: Github,   color: "#94a3b8" },
};

const GITHUB_RE = /^https?:\/\/(www\.)?github\.com\/[\w.\-]+\/[\w.\-]+/;

function parseGithubUrl(url: string) {
  const m = url.match(/github\.com\/([\w.\-]+)\/([\w.\-]+)/);
  return m ? { owner: m[1], repo: m[2] } : null;
}

export default function ReposTab() {
  const { repos, addRepo, removeRepo, updateRepo } = useRepoStore();
  const { addNode, addLink, nodes } = useGraphStore();

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    url: "",
    description: "",
    language: "",
    stars: "",
    tags: "",
    category: "ml" as GithubRepo["category"],
    notes: "",
  });
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<GithubRepo["category"] | "all">("all");

  const handleAdd = () => {
    if (!GITHUB_RE.test(form.url.trim())) {
      setError("URL inválida. Use: https://github.com/usuario/repositorio");
      return;
    }
    setError("");

    const parsed = parseGithubUrl(form.url.trim());
    const name = parsed ? `${parsed.owner}/${parsed.repo}` : form.url;
    const id = crypto.randomUUID();
    const repo: GithubRepo = {
      id,
      url: form.url.trim(),
      name,
      description: form.description,
      language: form.language,
      stars: parseInt(form.stars) || 0,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      category: form.category,
      notes: form.notes,
      added_at: new Date().toISOString(),
    };
    addRepo(repo);

    // Adiciona ao grafo automaticamente
    addNode({
      id: `repo-${id}`,
      label: parsed?.repo ?? name,
      category: "repo",
      tags: [...repo.tags, repo.language].filter(Boolean),
      importance: 7,
    });
    // Liga a nó de categoria relacionado
    const related = nodes.find((n) => n.category === form.category);
    if (related) addLink({ source: related.id, target: `repo-${id}`, strength: 0.6 });

    setForm({ url: "", description: "", language: "", stars: "", tags: "", category: "ml", notes: "" });
    setShowAdd(false);
  };

  const filtered = filter === "all" ? repos : repos.filter((r) => r.category === filter);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Repositórios GitHub
          </h2>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {repos.length} repositórios salvos · Conectados ao grafo de conhecimento
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105"
          style={{ background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", color: "#fff" }}
        >
          <Plus className="w-4 h-4" /> Adicionar Repo
        </button>
      </div>

      {/* Filtros por categoria */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setFilter("all")}
          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
          style={{
            background: filter === "all" ? "#8b5cf6" : "var(--bg-glass)",
            color: filter === "all" ? "#fff" : "var(--text-secondary)",
          }}
        >
          Todos ({repos.length})
        </button>
        {Object.entries(CATEGORY_LABELS).map(([k, v]) => {
          const count = repos.filter((r) => r.category === k).length;
          if (count === 0) return null;
          const Icon = v.icon;
          return (
            <button
              key={k}
              onClick={() => setFilter(k as GithubRepo["category"])}
              className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all"
              style={{
                background: filter === k ? v.color : "var(--bg-glass)",
                color: filter === k ? "#fff" : "var(--text-secondary)",
              }}
            >
              <Icon className="w-3 h-3" /> {v.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Lista de repos */}
      {filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center" style={{ color: "var(--text-muted)" }}>
          <Github className="w-14 h-14 mb-4 opacity-20" />
          <p className="text-lg font-medium">Nenhum repositório salvo ainda</p>
          <p className="text-sm mt-2 opacity-70">Adicione repositórios do GitHub para estudar e organizar seu aprendizado.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          <AnimatePresence>
            {filtered.map((repo) => {
              const cat = CATEGORY_LABELS[repo.category];
              const Icon = cat.icon;
              return (
                <motion.div
                  key={repo.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="glass p-4 flex items-start gap-4 group hover:scale-[1.01] transition-transform"
                >
                  <div className="p-2.5 rounded-xl shrink-0" style={{ background: `${cat.color}18`, border: `1px solid ${cat.color}30` }}>
                    <Icon className="w-5 h-5" style={{ color: cat.color }} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-sm hover:underline flex items-center gap-1"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {repo.name}
                        <ExternalLink className="w-3 h-3 opacity-50" />
                      </a>
                      {repo.language && (
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--bg-glass)", color: "var(--text-muted)" }}>
                          {repo.language}
                        </span>
                      )}
                      {repo.stars > 0 && (
                        <span className="flex items-center gap-0.5 text-xs" style={{ color: "#f59e0b" }}>
                          <Star className="w-3 h-3 fill-current" /> {repo.stars.toLocaleString()}
                        </span>
                      )}
                    </div>

                    {repo.description && (
                      <p className="text-xs mb-2 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
                        {repo.description}
                      </p>
                    )}

                    {repo.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {repo.tags.map((t) => (
                          <span key={t} className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1"
                            style={{ background: "var(--bg-glass)", color: "var(--text-muted)" }}>
                            <Tag className="w-2.5 h-2.5" />{t}
                          </span>
                        ))}
                      </div>
                    )}

                    {repo.notes && (
                      <p className="text-xs mt-2 italic" style={{ color: "var(--text-muted)" }}>
                        Nota: {repo.notes}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => removeRepo(repo.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-900/30"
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

      {/* Modal adicionar */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="glass-panel p-6 w-full max-w-lg space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>
                  Adicionar Repositório
                </h3>
                <button onClick={() => setShowAdd(false)} style={{ color: "var(--text-muted)" }}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>
                  <AlertCircle className="w-4 h-4" /> {error}
                </div>
              )}

              {[
                { label: "URL do GitHub *", key: "url", placeholder: "https://github.com/usuario/repo" },
                { label: "Descrição", key: "description", placeholder: "O que esse repo ensina..." },
                { label: "Linguagem principal", key: "language", placeholder: "Python, JavaScript..." },
                { label: "Stars (opcional)", key: "stars", placeholder: "1250" },
                { label: "Tags (vírgula)", key: "tags", placeholder: "machine learning, neural networks..." },
                { label: "Notas pessoais", key: "notes", placeholder: "Por que guardei este repo..." },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>{label}</label>
                  <input
                    value={form[key as keyof typeof form]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none focus:ring-1"
                    style={{ background: "var(--bg-glass)", borderColor: "var(--border-medium)", color: "var(--text-primary)" } as React.CSSProperties}
                  />
                </div>
              ))}

              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Categoria</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as GithubRepo["category"] }))}
                  className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none"
                  style={{ background: "var(--bg-glass)", borderColor: "var(--border-medium)", color: "var(--text-primary)" }}
                >
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleAdd}
                className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
                style={{ background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", color: "#fff" }}
              >
                Salvar Repositório + Adicionar ao Grafo
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
