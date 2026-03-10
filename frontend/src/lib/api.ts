import type {
  HealthResponse,
  DocumentUploadResponse,
  YouTubeExtractResponse,
  AIProcessResponse,
  TTSGenerateResponse,
} from "@/types/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Erro tipado para retornar ao cliente
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Erro HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {
      // ignora erro de parse
    }
    throw new ApiError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

// ─── Health ────────────────────────────────────────────────────────────────

export async function checkHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/api/health`, {
    method: "GET",
    cache: "no-store",
  });
  return handleResponse<HealthResponse>(res);
}

// ─── Data Ingestion ────────────────────────────────────────────────────────

export async function uploadPDF(
  file: File,
  onProgress?: (pct: number) => void
): Promise<DocumentUploadResponse> {
  const form = new FormData();
  form.append("file", file);

  // Progresso simulado enquanto fetch nao suporta nativo
  const progressInterval = onProgress
    ? setInterval(() => onProgress(Math.random() * 60 + 20), 300)
    : null;

  try {
    const res = await fetch(`${API_BASE}/api/upload/document`, {
      method: "POST",
      body: form,
    });
    if (progressInterval) {
      clearInterval(progressInterval);
      onProgress?.(100);
    }
    return handleResponse<DocumentUploadResponse>(res);
  } catch (err) {
    if (progressInterval) clearInterval(progressInterval);
    throw err;
  }
}

export async function extractYouTube(
  url: string
): Promise<YouTubeExtractResponse> {
  const res = await fetch(`${API_BASE}/api/upload/youtube`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  return handleResponse<YouTubeExtractResponse>(res);
}

// ─── AI Processing ─────────────────────────────────────────────────────────

export async function processAI(
  content: string,
  mode: "summary" | "flashcards" | "podcast_script"
): Promise<AIProcessResponse> {
  const res = await fetch(`${API_BASE}/api/ai/process`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, mode }),
  });
  return handleResponse<AIProcessResponse>(res);
}

// ─── TTS ───────────────────────────────────────────────────────────────────

export async function generateAudio(
  text: string,
  voice: "pt-BR-AntonioNeural" | "pt-BR-FranciscaNeural" = "pt-BR-AntonioNeural"
): Promise<TTSGenerateResponse> {
  const res = await fetch(`${API_BASE}/api/tts/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, voice }),
  });
  return handleResponse<TTSGenerateResponse>(res);
}
