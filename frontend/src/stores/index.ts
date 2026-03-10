import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { IngestedDocument, AudioAsset, Flashcard } from "@/types/api";

// ─── Theme Store ─────────────────────────────────────────────────────────────
interface ThemeState {
  theme: "dark" | "light";
  toggleTheme: () => void;
  setTheme: (t: "dark" | "light") => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "dark",
      toggleTheme: () =>
        set((s) => {
          const next = s.theme === "dark" ? "light" : "dark";
          document.documentElement.setAttribute("data-theme", next);
          return { theme: next };
        }),
      setTheme: (theme) => {
        document.documentElement.setAttribute("data-theme", theme);
        set({ theme });
      },
    }),
    { name: "ai-study-hub-theme" }
  )
);

// ─── Graph Node (para o grafo cerebral) ──────────────────────────────────────
export interface GraphNode {
  id: string;
  label: string;
  category: "pdf" | "youtube" | "text" | "repo" | "book" | "concept" | "math" | "ml";
  tags: string[];
  importance: number; // 1-10, controla tamanho do nó
  color?: string;
  // Posição opcional (force-graph calcula se vazio)
  x?: number;
  y?: number;
  z?: number;
}

export interface GraphLink {
  source: string;
  target: string;
  strength: number; // 0-1
  label?: string;
}

interface GraphState {
  nodes: GraphNode[];
  links: GraphLink[];
  selectedNode: GraphNode | null;
  addNode: (node: GraphNode) => void;
  addLink: (link: GraphLink) => void;
  setSelectedNode: (node: GraphNode | null) => void;
  removeNode: (id: string) => void;
}

export const useGraphStore = create<GraphState>()(
  persist(
    (set) => ({
      nodes: [
        // Nós iniciais — mapa de conhecimento do Fabio
        { id: "logica", label: "Lógica de Programação", category: "concept", tags: ["fundamentos", "algoritmos"], importance: 9 },
        { id: "python", label: "Python", category: "concept", tags: ["linguagem", "programação"], importance: 10 },
        { id: "pandas", label: "Pandas / NumPy", category: "concept", tags: ["data science", "python"], importance: 8 },
        { id: "stats", label: "Estatística", category: "math", tags: ["math", "ml"], importance: 8 },
        { id: "ml", label: "Machine Learning", category: "ml", tags: ["ia", "modelos"], importance: 10 },
        { id: "dl", label: "Deep Learning", category: "ml", tags: ["redes neurais", "ia"], importance: 9 },
        { id: "sql", label: "SQL / Banco de Dados", category: "concept", tags: ["dados", "db"], importance: 7 },
        { id: "git", label: "Git & GitHub", category: "concept", tags: ["versionamento"], importance: 7 },
        { id: "viz", label: "Visualização de Dados", category: "concept", tags: ["graficos", "matplotlib"], importance: 7 },
        { id: "algebra", label: "Álgebra Linear", category: "math", tags: ["math", "vetores", "matrizes"], importance: 8 },
        { id: "calculus", label: "Cálculo", category: "math", tags: ["math", "derivadas"], importance: 7 },
        { id: "nlp", label: "NLP / LLMs", category: "ml", tags: ["linguagem", "ia", "transformers"], importance: 8 },
      ],
      links: [
        { source: "logica", target: "python", strength: 0.9 },
        { source: "python", target: "pandas", strength: 0.95 },
        { source: "pandas", target: "viz", strength: 0.8 },
        { source: "stats", target: "ml", strength: 0.95 },
        { source: "algebra", target: "ml", strength: 0.9 },
        { source: "calculus", target: "ml", strength: 0.8 },
        { source: "ml", target: "dl", strength: 0.95 },
        { source: "dl", target: "nlp", strength: 0.85 },
        { source: "pandas", target: "ml", strength: 0.85 },
        { source: "sql", target: "pandas", strength: 0.7 },
        { source: "git", target: "python", strength: 0.6 },
        { source: "algebra", target: "dl", strength: 0.88 },
        { source: "viz", target: "ml", strength: 0.7 },
      ],
      selectedNode: null,
      addNode: (node) =>
        set((s) => ({ nodes: s.nodes.find((n) => n.id === node.id) ? s.nodes : [...s.nodes, node] })),
      addLink: (link) =>
        set((s) => ({ links: [...s.links, link] })),
      setSelectedNode: (selectedNode) => set({ selectedNode }),
      removeNode: (id) =>
        set((s) => ({
          nodes: s.nodes.filter((n) => n.id !== id),
          links: s.links.filter((l) => l.source !== id && l.target !== id),
        })),
    }),
    { name: "ai-study-hub-graph" }
  )
);

// ─── GitHub Repository Store ──────────────────────────────────────────────────
export interface GithubRepo {
  id: string;
  url: string;
  name: string;
  description: string;
  language: string;
  stars: number;
  tags: string[];
  category: "ml" | "data" | "python" | "web" | "math" | "other";
  notes: string;
  added_at: string;
}

interface RepoState {
  repos: GithubRepo[];
  addRepo: (repo: GithubRepo) => void;
  removeRepo: (id: string) => void;
  updateRepo: (id: string, updates: Partial<GithubRepo>) => void;
}

export const useRepoStore = create<RepoState>()(
  persist(
    (set) => ({
      repos: [],
      addRepo: (repo) => set((s) => ({ repos: [repo, ...s.repos] })),
      removeRepo: (id) => set((s) => ({ repos: s.repos.filter((r) => r.id !== id) })),
      updateRepo: (id, updates) =>
        set((s) => ({ repos: s.repos.map((r) => (r.id === id ? { ...r, ...updates } : r)) })),
    }),
    { name: "ai-study-hub-repos" }
  )
);

// ─── Book Library Store ───────────────────────────────────────────────────────
export interface Book {
  id: string;
  title: string;
  author: string;
  language: "pt" | "en" | "other";
  category: "ml" | "data" | "python" | "math" | "algorithm" | "stats" | "dl" | "other";
  tags: string[];
  pages?: number;
  year?: number;
  rating?: number; // 1-5
  status: "unread" | "reading" | "done";
  notes: string;
  file_path?: string; // path local do PDF
  cover_url?: string;
  added_at: string;
}

interface BookState {
  books: Book[];
  addBook: (book: Book) => void;
  removeBook: (id: string) => void;
  updateBook: (id: string, updates: Partial<Book>) => void;
  setStatus: (id: string, status: Book["status"]) => void;
}

export const useBookStore = create<BookState>()(
  persist(
    (set) => ({
      books: [],
      addBook: (book) => set((s) => ({ books: [book, ...s.books] })),
      removeBook: (id) => set((s) => ({ books: s.books.filter((b) => b.id !== id) })),
      updateBook: (id, updates) =>
        set((s) => ({ books: s.books.map((b) => (b.id === id ? { ...b, ...updates } : b)) })),
      setStatus: (id, status) =>
        set((s) => ({ books: s.books.map((b) => (b.id === id ? { ...b, status } : b)) })),
    }),
    { name: "ai-study-hub-books" }
  )
);

// ─── Document Store ───────────────────────────────────────────────────────────
interface DocumentState {
  documents: IngestedDocument[];
  currentContent: string;
  isLoading: boolean;
  loadingMessage: string;
  error: string | null;
  addDocument: (doc: IngestedDocument) => void;
  setCurrentContent: (content: string) => void;
  setLoading: (loading: boolean, message?: string) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useDocumentStore = create<DocumentState>((set) => ({
  documents: [],
  currentContent: "",
  isLoading: false,
  loadingMessage: "",
  error: null,
  addDocument: (doc) => set((s) => ({ documents: [doc, ...s.documents] })),
  setCurrentContent: (content) => set({ currentContent: content }),
  setLoading: (isLoading, loadingMessage = "") => set({ isLoading, loadingMessage }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));

// ─── Audio Store ──────────────────────────────────────────────────────────────
interface AudioState {
  audios: AudioAsset[];
  currentAudio: AudioAsset | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isGenerating: boolean;
  addAudio: (audio: AudioAsset) => void;
  setCurrentAudio: (audio: AudioAsset | null) => void;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  setIsGenerating: (generating: boolean) => void;
}

export const useAudioStore = create<AudioState>((set) => ({
  audios: [],
  currentAudio: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  isGenerating: false,
  addAudio: (audio) => set((s) => ({ audios: [audio, ...s.audios] })),
  setCurrentAudio: (currentAudio) => set({ currentAudio, currentTime: 0 }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
}));

// ─── Flashcard Store ──────────────────────────────────────────────────────────
interface FlashcardState {
  flashcards: Flashcard[];
  currentIndex: number;
  isFlipped: boolean;
  isGenerating: boolean;
  setFlashcards: (cards: Flashcard[]) => void;
  setCurrentIndex: (index: number) => void;
  nextCard: () => void;
  prevCard: () => void;
  flipCard: () => void;
  setIsGenerating: (generating: boolean) => void;
  reset: () => void;
}

export const useFlashcardStore = create<FlashcardState>((set) => ({
  flashcards: [],
  currentIndex: 0,
  isFlipped: false,
  isGenerating: false,
  setFlashcards: (flashcards) => set({ flashcards, currentIndex: 0, isFlipped: false }),
  setCurrentIndex: (currentIndex) => set({ currentIndex, isFlipped: false }),
  nextCard: () => set((s) => ({ currentIndex: Math.min(s.currentIndex + 1, s.flashcards.length - 1), isFlipped: false })),
  prevCard: () => set((s) => ({ currentIndex: Math.max(s.currentIndex - 1, 0), isFlipped: false })),
  flipCard: () => set((s) => ({ isFlipped: !s.isFlipped })),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  reset: () => set({ flashcards: [], currentIndex: 0, isFlipped: false }),
}));
