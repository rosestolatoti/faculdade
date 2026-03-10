import os
import uuid
import asyncio
import subprocess
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, validator

router = APIRouter()

ALLOWED_VOICES = {
    "pt-BR-AntonioNeural",
    "pt-BR-FranciscaNeural",
    "pt-BR-ThalitaNeural",
    "en-US-AriaNeural",
    "en-US-GuyNeural",
}


class TTSRequest(BaseModel):
    text: str
    voice: str = "pt-BR-AntonioNeural"

    @validator("text")
    def text_must_not_be_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("O texto nao pode ser vazio.")
        if len(v) > 10_000:
            raise ValueError("Texto excede o limite de 10.000 caracteres.")
        return v

    @validator("voice")
    def voice_must_be_allowed(cls, v: str) -> str:
        if v not in ALLOWED_VOICES:
            raise ValueError(
                f"Voz invalida. Permitidas: {', '.join(sorted(ALLOWED_VOICES))}"
            )
        return v


@router.post("/tts/generate")
async def generate_audio(req: TTSRequest):
    """
    Gera um audio MP3 a partir de texto usando edge-tts.
    - Sanitizacao completa: voz validada por whitelist, texto passado como argumento
      de lista (sem shell=True) eliminando qualquer risco de injecao.
    - Retorna o arquivo MP3 diretamente como resposta ou o caminho local.
    """
    filename = f"/tmp/{uuid.uuid4()}.mp3"

    # SEGURO: argumentos passados como lista, nao como string de shell.
    # Isso elimina completamente o risco de shell injection.
    cmd = [
        "edge-tts",
        "--voice",
        req.voice,
        "--text",
        req.text,
        "--write-media",
        filename,
    ]

    try:
        process = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await process.communicate()

        if process.returncode != 0:
            error_msg = stderr.decode(errors="replace").strip()
            raise HTTPException(
                status_code=500, detail=f"Erro ao gerar audio: {error_msg}"
            )

        if not os.path.exists(filename) or os.path.getsize(filename) == 0:
            raise HTTPException(
                status_code=500, detail="Arquivo de audio nao foi gerado corretamente."
            )

        # TODO: Fazer upload do arquivo para o Supabase Storage e retornar URL publica.
        # Por hora retornamos o caminho local para uso imediato no servidor.
        return {
            "status": "success",
            "message": "Audio gerado com sucesso.",
            "local_path": filename,
            "voice_used": req.voice,
            "char_count": len(req.text),
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
