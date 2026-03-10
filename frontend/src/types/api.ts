// Tipos que espelham os schemas Pydantic do backend

export interface HealthResponse {
  status: "ok";
  message: string;
  services: {
    groq_api: "configured" | "mock_mode";
    supabase: "configured" | "not_configured";
  };
}

export interface DocumentUploadResponse {
  status: "success";
  filename: string;
  total_pages: number;
  char_count: number;
  content: string;
  content_truncated: boolean;
}

export interface YouTubeExtractResponse {
  status: "success";
  title: string;
  duration_seconds: number;
  has_transcript: boolean;
  content: string;
}

export interface AIProcessResponse {
  status: "success" | "mock";
  mode: "summary" | "flashcards" | "podcast_script";
  result: string;
  info?: string;
}

export interface TTSGenerateResponse {
  status: "success";
  message: string;
  local_path: string;
  voice_used: string;
  char_count: number;
}

// Flashcard parseado do JSON retornado pela LLM
export interface Flashcard {
  pergunta: string;
  resposta: string;
}

// Documento ingerido (local, antes de salvar no Supabase)
export interface IngestedDocument {
  id: string;
  title: string;
  type: "pdf" | "youtube" | "text";
  content: string;
  created_at: string;
}

// Audio gerado
export interface AudioAsset {
  id: string;
  title: string;
  type: "podcast_duo" | "professor_solo";
  local_path: string;
  created_at: string;
}
