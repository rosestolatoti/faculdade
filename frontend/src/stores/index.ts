import { create } from "zustand";
import type { IngestedDocument, AudioAsset, Flashcard } from "@/types/api";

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

  addDocument: (doc) =>
    set((state) => ({ documents: [doc, ...state.documents] })),

  setCurrentContent: (content) => set({ currentContent: content }),

  setLoading: (isLoading, loadingMessage = "") =>
    set({ isLoading, loadingMessage }),

  setError: (error) => set({ error }),

  clearError: () => set({ error: null }),
}));

// ─── Audio Store ────────────────────────────────────────────────────────────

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

  addAudio: (audio) =>
    set((state) => ({ audios: [audio, ...state.audios] })),

  setCurrentAudio: (currentAudio) => set({ currentAudio, currentTime: 0 }),

  setIsPlaying: (isPlaying) => set({ isPlaying }),

  setCurrentTime: (currentTime) => set({ currentTime }),

  setDuration: (duration) => set({ duration }),

  setVolume: (volume) => set({ volume }),

  setIsGenerating: (isGenerating) => set({ isGenerating }),
}));

// ─── Flashcard Store ────────────────────────────────────────────────────────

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

export const useFlashcardStore = create<FlashcardState>((set, get) => ({
  flashcards: [],
  currentIndex: 0,
  isFlipped: false,
  isGenerating: false,

  setFlashcards: (flashcards) => set({ flashcards, currentIndex: 0, isFlipped: false }),

  setCurrentIndex: (currentIndex) => set({ currentIndex, isFlipped: false }),

  nextCard: () =>
    set((state) => ({
      currentIndex: Math.min(state.currentIndex + 1, state.flashcards.length - 1),
      isFlipped: false,
    })),

  prevCard: () =>
    set((state) => ({
      currentIndex: Math.max(state.currentIndex - 1, 0),
      isFlipped: false,
    })),

  flipCard: () => set((state) => ({ isFlipped: !state.isFlipped })),

  setIsGenerating: (isGenerating) => set({ isGenerating }),

  reset: () => set({ flashcards: [], currentIndex: 0, isFlipped: false }),
}));
