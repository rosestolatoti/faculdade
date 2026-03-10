import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from dotenv import load_dotenv

from api.data_ingestion import router as ingestion_router
from api.ai_engine import router as ai_router
from api.tts_engine import router as tts_router

# Carrega variaveis de ambiente do .env
load_dotenv()

# Logging estruturado
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("ai-study-hub")

# Rate limiter global
limiter = Limiter(key_func=get_remote_address)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("AI Study Hub Backend iniciando...")
    yield
    logger.info("AI Study Hub Backend encerrando...")


app = FastAPI(
    title="AI Study Hub API",
    description=(
        "Backend da plataforma educacional com IA para estudantes de "
        "Machine Learning, Ciencia de Dados e Python.\n\n"
        "## Endpoints\n"
        "- **Data Ingestion**: Upload de PDFs e extracao de YouTube\n"
        "- **AI Processing**: Resumos, Flashcards e Scripts de Podcast via Groq\n"
        "- **Text-to-Speech**: Geracao de audio MP3 com vozes neurais\n"
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# Rate limiting
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS — permite frontend local e producao
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
# Adiciona URL de producao se configurada no .env
prod_url = os.environ.get("FRONTEND_URL")
if prod_url:
    ALLOWED_ORIGINS.append(prod_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Registra routers
app.include_router(ingestion_router, prefix="/api", tags=["Data Ingestion"])
app.include_router(ai_router, prefix="/api", tags=["AI Processing Core"])
app.include_router(tts_router, prefix="/api", tags=["Text to Speech Engine"])


@app.get("/api/health", tags=["Health"])
async def health_check():
    """Verifica a saude da API e configuracoes de ambiente."""
    groq_configured = os.environ.get("GROQ_API_KEY") not in (
        None,
        "",
        "your-groq-api-key",
        "mock-key",
    )
    supabase_configured = os.environ.get("SUPABASE_URL") not in (
        None,
        "",
        "https://your-project-url.supabase.co",
    )
    return {
        "status": "ok",
        "message": "AI Study Hub Backend is running.",
        "services": {
            "groq_api": "configured" if groq_configured else "mock_mode",
            "supabase": "configured" if supabase_configured else "not_configured",
        },
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
