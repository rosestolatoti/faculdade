# AI Study Hub

> Plataforma educacional full-stack com Inteligencia Artificial para estudantes de Machine Learning, Ciencia de Dados e Python.

---

## O que e o AI Study Hub?

O **AI Study Hub** transforma qualquer material de estudo em experiencias interativas de aprendizado. Importe PDFs, cole links do YouTube ou textos e a plataforma automaticamente gera:

- **Resumos em Markdown** com os pontos-chave do conteudo
- **Flashcards de pergunta e resposta** para revisao espacada
- **Scripts de podcast** com dois apresentadores debatendo o conteudo
- **Audios em voz neural** para escutar enquanto estuda
- **Grafo 3D interativo** visualizando as conexoes entre topicos

---

## Stack Tecnologica

### Frontend
| Tecnologia | Versao | Funcao |
|---|---|---|
| Next.js | 16.1.6 | Framework React com App Router |
| React | 19.2.3 | Biblioteca de interface |
| TypeScript | 5 | Tipagem estatica |
| Tailwind CSS | 4 | Estilos utility-first |
| Framer Motion | 12 | Animacoes fluidas |
| Zustand | 5 | Gerenciamento de estado global |
| Lucide React | latest | Icones SVG |
| react-force-graph-3d | latest | Grafo 3D interativo |

### Backend
| Tecnologia | Versao | Funcao |
|---|---|---|
| Python | 3.12 | Linguagem principal |
| FastAPI | 0.109.2 | Framework web async |
| Uvicorn | 0.27.1 | Servidor ASGI |
| Pydantic | v2 | Validacao de dados |
| Groq SDK | latest | LLM API (Llama 3 8B) |
| PyPDF2 | 3+ | Extracao de texto de PDFs |
| yt-dlp | latest | Download de legendas do YouTube |
| edge-tts | latest | Text-to-Speech gratuito (vozes neurais) |
| slowapi | latest | Rate limiting |
| Supabase | latest | Backend-as-a-Service (PostgreSQL + Storage) |

### Banco de Dados
| Tecnologia | Funcao |
|---|---|
| Supabase (PostgreSQL) | Usuarios, documentos, audios, flashcards |
| pgvector | Embeddings vetoriais para busca semantica |
| Row Level Security | Seguranca por usuario em todas as tabelas |

---

## Estrutura do Projeto

```
ai-study-hub/
├── frontend/                    # Next.js App Router
│   ├── src/
│   │   ├── app/
│   │   │   ├── globals.css      # Dark mode + Glassmorphism
│   │   │   ├── layout.tsx       # Root layout (SEO, fonts)
│   │   │   └── page.tsx         # Dashboard principal
│   │   ├── components/
│   │   │   ├── AudioPlayer.tsx  # Player fixo HTML5 com seek
│   │   │   ├── KnowledgeGraph.tsx  # Grafo 3D interativo
│   │   │   └── tabs/
│   │   │       ├── UploadTab.tsx    # Upload PDF + YouTube + texto
│   │   │       ├── LibraryTab.tsx   # Resumos + Flashcards
│   │   │       └── PodcastsTab.tsx  # Geracao e listagem de audios
│   │   ├── lib/
│   │   │   └── api.ts           # Cliente HTTP tipado centralizado
│   │   ├── stores/
│   │   │   └── index.ts         # Stores Zustand (docs, audio, flashcards)
│   │   └── types/
│   │       └── api.ts           # Interfaces TypeScript espelhando o backend
│   ├── package.json
│   └── next.config.ts
│
├── backend/                     # Python FastAPI
│   ├── main.py                  # App + CORS + Rate limiting + Logging
│   ├── requirements.txt         # Todas as dependencias
│   ├── db_schema.sql            # Schema PostgreSQL completo
│   ├── .env.example             # Variaveis de ambiente (copie para .env)
│   └── api/
│       ├── ai_engine.py         # Groq Llama3: summary, flashcards, podcast
│       ├── data_ingestion.py    # Upload PDF + YouTube extractor
│       └── tts_engine.py        # edge-tts audio generator (seguro)
│
└── RELATORIOS/
    └── relatoriocompleto.md     # Analise tecnica completa do projeto
```

---

## Como rodar localmente

### Pre-requisitos
- Node.js >= 20.9.0
- Python 3.12
- `edge-tts` instalado globalmente (`pip install edge-tts`)
- `ffmpeg` instalado no sistema

### Backend

```bash
cd backend

# Crie o arquivo de variaveis de ambiente
cp .env.example .env
# Edite .env e insira suas chaves (Groq e Supabase)

# Instale as dependencias
pip install -r requirements.txt

# Inicie o servidor (hot reload)
uvicorn main:app --reload --port 8000
```

API disponivel em: http://localhost:8000
Swagger UI: http://localhost:8000/docs

### Frontend

```bash
cd frontend

# Instale as dependencias
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Interface disponivel em: http://localhost:3000

---

## Variaveis de Ambiente

### Backend (`backend/.env`)
```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_KEY=sua-service-role-key

GROQ_API_KEY=sua-groq-api-key
GEMINI_API_KEY=sua-gemini-api-key     # opcional

FRONTEND_URL=http://localhost:3000    # URL do frontend em producao
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
NEXT_PUBLIC_API_URL=http://localhost:8000
```

> **Sobre a Groq API**: O backend funciona em modo mock sem chave configurada.
> Para respostas reais de IA, obtenha uma chave gratuita em https://console.groq.com

---

## Endpoints da API

| Metodo | Rota | Descricao |
|---|---|---|
| `GET` | `/api/health` | Saude da API e status dos servicos |
| `POST` | `/api/upload/document` | Upload e extracao de texto de PDF |
| `POST` | `/api/upload/youtube` | Extracao de transcricao/legendas do YouTube |
| `POST` | `/api/ai/process` | Gerar resumo, flashcards ou script de podcast |
| `POST` | `/api/tts/generate` | Gerar audio MP3 com vozes neurais |

---

## Features Implementadas

- [x] Upload de PDFs com extracao completa de texto (sem corte de conteudo)
- [x] Extracao de YouTube com limpeza de VTT/legendas
- [x] Geracao de resumos em Markdown via Llama 3 (Groq)
- [x] Geracao de 5 flashcards Q&A via Llama 3 (Groq)
- [x] Geracao de script de podcast duo (Antonio + Francisca)
- [x] Sintese de voz com vozes neurais pt-BR (edge-tts)
- [x] Grafo 3D interativo com react-force-graph-3d
- [x] Player de audio fixo com controles play/pause/seek/volume
- [x] Animacao flip de flashcards (frente e verso)
- [x] Interface Dark Mode premium com Glassmorphism
- [x] Animacoes de transicao suaves (Framer Motion)
- [x] Estado global com Zustand (documentos, audio, flashcards)
- [x] Rate limiting na API (slowapi)
- [x] Logging estruturado no backend
- [x] Validacao robusta de input (voz por whitelist, URL por regex)
- [x] Protecao contra shell injection no TTS

## Em Desenvolvimento

- [ ] Conexao real com Supabase (persistencia de dados)
- [ ] Politicas RLS no banco de dados
- [ ] Upload de audio para Supabase Storage
- [ ] Grafo 3D alimentado com dados reais
- [ ] Github-style streak de estudos
- [ ] Highlight Magic (menu flutuante de selecao de texto)
- [ ] Terminal Python no navegador (Pyodide)
- [ ] Deploy: Vercel (frontend) + Render (backend)

---

## Seguranca

- **Shell Injection**: Eliminada no TTS — argumentos passados como lista (sem `shell=True`)
- **Validacao de voz**: Whitelist estrita de vozes permitidas
- **Validacao de URL**: Regex para aceitar apenas URLs validas do YouTube
- **Rate limiting**: Protecao contra abuso com slowapi
- **CORS**: Apenas origens autorizadas podem acessar a API
- **Variaveis de ambiente**: Chaves nunca expostas no codigo

---

## Licenca

Projeto educacional — desenvolvido para portfolio e estudo de IA/ML.

---

*AI Study Hub — Aprenda mais rapido com Inteligencia Artificial.*
