import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from groq import Groq

router = APIRouter()
client = Groq(api_key=os.environ.get("GROQ_API_KEY", "mock-key"))

class SummarizationRequest(BaseModel):
    content: str
    mode: str = "summary" # summary, flashcards, podcast_script

@router.post("/ai/process")
async def process_content(req: SummarizationRequest):
    """
    Processa um texto cru para gerar Resumos, Scripts de Podcast ou Flashcards 
    usando a API ultrarrápida do Groq (Llama 3).
    """
    system_prompt = "Você é um professor de Inteligência Artificial e Ciência de Dados muito didático."
    
    if req.mode == "summary":
        prompt = f"Faça um resumo com tópicos chaves em Markdown do texto a seguir:\n\n{req.content[:4000]}"
    elif req.mode == "podcast_script":
        prompt = f"Gere um script de podcast entre dois apresentadores (Antônio, host senior, e Francisca, co-host curiosa) debatendo este texto:\n\n{req.content[:4000]}"
    elif req.mode == "flashcards":
        prompt = f"Gere 3 flashcards de pergunta e resposta com base neste texto:\n\n{req.content[:4000]}"
    else:
        raise HTTPException(status_code=400, detail="Modo inválido")
    
    try:
        # Se for mock key (ainda não tiver configurado), retornamos mock de sucesso
        if os.environ.get("GROQ_API_KEY") in [None, "your-groq-api-key", "mock-key"]:
            return {
                "status": "success", 
                "result": f"[MOCK Groq API] - Você preicsa de uma chave da Groq para rodar LLM de verdade. Prompt recebido: {req.mode}"
            }

        chat_completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            model="llama3-8b-8192",
            temperature=0.7,
        )
        return {"status": "success", "result": chat_completion.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
