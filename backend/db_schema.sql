-- AI Study Hub - Database Schema (PostgreSQL via Supabase)

-- Habilitar a extensão vetorial (pgvector)
CREATE EXTENSION IF NOT EXISTS vector;

-- Tabela de Usuários (Estende o auth.users padrão do Supabase se necessário)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name TEXT,
  study_streak INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de Documentos / Ingestões (PDFs, Videos Youtube Extraídos)
CREATE TABLE public.documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL, -- 'pdf', 'youtube', 'text', 'excel'
  content TEXT, -- Base text extracted
  embedding vector(1536), -- Para busca semântica (OpenAI text-embedding-ada-002 ou similar)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Grafo 3D (Nodes) e Conexões
CREATE TABLE public.knowledge_nodes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  label TEXT NOT NULL,
  description TEXT,
  group_type TEXT, -- 'python', 'math', 'machine_learning'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.knowledge_edges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  source_node UUID REFERENCES public.knowledge_nodes(id) ON DELETE CASCADE,
  target_node UUID REFERENCES public.knowledge_nodes(id) ON DELETE CASCADE
);

-- Podcasts e Aulas em Audio
CREATE TABLE public.audio_assets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  document_id UUID REFERENCES public.documents(id),
  title TEXT NOT NULL,
  type TEXT, -- 'podcast_duo', 'professor_solo'
  file_path TEXT NOT NULL, -- Reference to Supabase Storage path
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Flashcards Dinâmicos
CREATE TABLE public.flashcards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  document_id UUID REFERENCES public.documents(id),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  next_review TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS (Row Level Security) - Basic Setup para Supabase Free Tier
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audio_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;
