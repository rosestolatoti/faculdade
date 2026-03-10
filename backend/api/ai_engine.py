import os
import logging
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, validator

router = APIRouter()
logger = logging.getLogger(__name__)

# Modos suportados pelo engine
VALID_MODES = {"summary", "flashcards", "podcast_script"}

SYSTEM_PROMPT = (
    "Voce e um professor especialista em Inteligencia Artificial, "
    "Machine Learning e Ciencia de Dados. Suas respostas sao sempre "
    "didaticas, precisas e em Portugues do Brasil."
)

PROMPTS = {
    "summary": (
        "Faca um resumo completo em Markdown com:\n"
        "- Titulo principal\n"
        "- Topicos-chave em bullet points\n"
        "- Conceitos importantes em **negrito**\n"
        "- Um paragrafo de conclusao\n\n"
        "Texto:\n{content}"
    ),
    "podcast_script": (
        "Gere um script de podcast entre dois apresentadores:\n"
        "- **Antonio** (host senior, experiente, usa analogias praticas)\n"
        "- **Francisca** (co-host curiosa, faz perguntas que o iniciante teria)\n\n"
        "O script deve ter minimo 8 falas alternadas, ser educativo e envolvente.\n"
        "Formato: ANTONIO: [fala]\nFRANCISCA: [fala]\n\n"
        "Texto-base:\n{content}"
    ),
    "flashcards": (
        "Gere 5 flashcards de estudo com base no texto abaixo.\n"
        "Formato JSON puro (sem markdown, sem ```json):\n"
        "[\n"
        '  {"pergunta": "...", "resposta": "..."},\n'
        "  ...\n"
        "]\n\n"
        "Texto:\n{content}"
    ),
}


class AIRequest(BaseModel):
    content: str
    mode: str = "summary"

    @validator("content")
    def content_not_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("O conteudo nao pode ser vazio.")
        return v

    @validator("mode")
    def mode_must_be_valid(cls, v: str) -> str:
        if v not in VALID_MODES:
            raise ValueError(
                f"Modo invalido '{v}'. Modos disponiveis: {', '.join(sorted(VALID_MODES))}"
            )
        return v


def _is_mock_key(key: str | None) -> bool:
    return key in (None, "", "your-groq-api-key", "mock-key")


@router.post("/ai/process")
async def process_content(req: AIRequest):
    """
    Processa texto usando Groq (Llama 3) para gerar:
    - summary: resumo em Markdown
    - flashcards: 5 cartoes Q&A em JSON
    - podcast_script: script de podcast duo (Antonio + Francisca)

    Fallback inteligente para mock quando GROQ_API_KEY nao configurada.
    """
    api_key = os.environ.get("GROQ_API_KEY")

    # Modo mock para desenvolvimento sem API key
    if _is_mock_key(api_key):
        logger.warning("GROQ_API_KEY nao configurada — retornando resposta mock.")
        mock_responses = {
            "summary": (
                "# [MOCK] Resumo do Conteudo\n\n"
                "## Topicos Principais\n"
                "- **Conceito 1**: Descricao do primeiro conceito importante\n"
                "- **Conceito 2**: Descricao do segundo conceito\n"
                "- **Conceito 3**: Aplicacoes praticas\n\n"
                "## Conclusao\n"
                "Configure sua `GROQ_API_KEY` no `.env` para resumos reais com Llama 3."
            ),
            "flashcards": (
                '[{"pergunta": "O que e IA?", "resposta": "Inteligencia Artificial e a '
                'simulacao de inteligencia humana em maquinas."}, '
                '{"pergunta": "O que e Machine Learning?", "resposta": "Subarea da IA onde '
                'sistemas aprendem com dados sem serem explicitamente programados."}]'
            ),
            "podcast_script": (
                "ANTONIO: Hoje vamos falar sobre um topico incrivel!\n"
                "FRANCISCA: Estou curiosa, Antonio. Pode explicar de forma simples?\n"
                "ANTONIO: Claro! Imagine que voce esta ensinando uma crianca...\n"
                "FRANCISCA: Ah, entendi! E como isso se aplica na pratica?\n"
                "Configure sua GROQ_API_KEY para gerar scripts reais com Llama 3."
            ),
        }
        return {
            "status": "mock",
            "mode": req.mode,
            "result": mock_responses[req.mode],
            "info": "Defina GROQ_API_KEY no backend/.env para respostas reais.",
        }

    # Chamada real ao Groq
    try:
        from groq import Groq

        client = Groq(api_key=api_key)
        prompt = PROMPTS[req.mode].format(content=req.content[:6000])

        chat_completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
            model="llama3-8b-8192",
            temperature=0.7,
            max_tokens=2048,
        )

        result = chat_completion.choices[0].message.content
        logger.info(
            "AI process concluido: mode=%s, input_chars=%d, output_chars=%d",
            req.mode,
            len(req.content),
            len(result),
        )

        return {
            "status": "success",
            "mode": req.mode,
            "result": result,
        }

    except Exception as e:
        logger.error("Erro no AI process: %s", str(e))
        raise HTTPException(status_code=500, detail=f"Erro na API de IA: {str(e)}")
