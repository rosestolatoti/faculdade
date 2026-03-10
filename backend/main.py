from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.data_ingestion import router as ingestion_router
from api.ai_engine import router as ai_router
from api.tts_engine import router as tts_router

app = FastAPI(
    title="AI Study Hub API",
    description="Backend para a plataforma educacional focada em IA, Machine Learning e Ciência de Dados.",
    version="1.0.0"
)

# Configuração de CORS - Permitir frontend local e futuro frontend em produção
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    # Adicionar URL de Produção Vercel no Futuro
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ingestion_router, prefix="/api", tags=["Data Ingestion"])
app.include_router(ai_router, prefix="/api", tags=["AI Processing Core"])
app.include_router(tts_router, prefix="/api", tags=["Text to Speech Engine"])

@app.get("/api/health")
async def health_check():
    """
    Endpoint para checar a saúde da API.
    """
    return {"status": "ok", "message": "AI Study Hub Backend is running gracefully! 🚀"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
