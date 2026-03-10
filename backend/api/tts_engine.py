import os
import uuid
import asyncio
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

class TTSRequest(BaseModel):
    text: str
    voice: str = "pt-BR-AntonioNeural" # Ou pt-BR-FranciscaNeural

@router.post("/tts/generate")
async def generate_audio(req: TTSRequest):
    """
    Utiliza o edge-tts em sub-processo autônomo para gerar um áudio MP3 de alta qualidade.
    Futuramente, enviará o MP3 direto para o Storage do Supabase e retornará a URL Pública.
    """
    try:
        filename = f"/tmp/{uuid.uuid4()}.mp3"
        # O edge-tts é invocado no terminal
        cmd = f"edge-tts --voice {req.voice} --text '{req.text}' --write-media {filename}"
        
        import subprocess
        process = await asyncio.create_subprocess_shell(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        stdout, stderr = await process.communicate()
        
        if process.returncode != 0:
            raise Exception(f"Erro tts: {stderr.decode()}")
            
        # TODO: Fazer upload do arquivo `{filename}` para o Supabase Storage.
        # Por hora, simulamos o endpoint de retorno
        return {
            "status": "success",
            "message": "Áudio gerado",
            "local_path": filename
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
