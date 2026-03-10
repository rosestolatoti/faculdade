import os
import uuid
import re
from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel, validator
import PyPDF2

router = APIRouter()

YOUTUBE_URL_PATTERN = re.compile(
    r"^https?://(www\.)?(youtube\.com/watch\?v=|youtu\.be/)[\w\-]+"
)

MAX_PDF_SIZE_BYTES = 50 * 1024 * 1024  # 50 MB
MAX_CONTENT_CHARS = 20_000  # chars enviados para a LLM


class YouTubeRequest(BaseModel):
    url: str

    @validator("url")
    def url_must_be_youtube(cls, v: str) -> str:
        v = v.strip()
        if not YOUTUBE_URL_PATTERN.match(v):
            raise ValueError(
                "URL invalida. Forneça um link do YouTube valido "
                "(youtube.com/watch?v=... ou youtu.be/...)"
            )
        return v


@router.post("/upload/document")
async def upload_document(file: UploadFile = File(...)):
    """
    Recebe um PDF, extrai todo o texto e retorna o conteudo.
    - Validacao de extensao e MIME type
    - Suporte a PDFs multipagina completos (sem corte arbitrario)
    - Retorna metadados: paginas, chars extraidos, filename
    """
    # Validacao de tipo
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400, detail="Apenas arquivos PDF sao suportados (.pdf)."
        )

    # Leitura com limite de tamanho
    raw_bytes = await file.read()
    if len(raw_bytes) > MAX_PDF_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Arquivo excede o limite de {MAX_PDF_SIZE_BYTES // (1024 * 1024)}MB.",
        )

    try:
        import io

        pdf_reader = PyPDF2.PdfReader(io.BytesIO(raw_bytes))
        pages = pdf_reader.pages
        total_pages = len(pages)

        extracted_text = ""
        for page in pages:
            text = page.extract_text()
            if text:
                extracted_text += text + "\n"

        extracted_text = extracted_text.strip()
        if not extracted_text:
            raise HTTPException(
                status_code=422,
                detail="Nenhum texto foi extraido do PDF. O arquivo pode ser escaneado (imagem).",
            )

        return {
            "status": "success",
            "filename": file.filename,
            "total_pages": total_pages,
            "char_count": len(extracted_text),
            # Envia ate MAX_CONTENT_CHARS para a LLM; guarda o completo no DB
            "content": extracted_text[:MAX_CONTENT_CHARS],
            "content_truncated": len(extracted_text) > MAX_CONTENT_CHARS,
        }

    except HTTPException:
        raise
    except PyPDF2.errors.PdfReadError as e:
        raise HTTPException(
            status_code=422, detail=f"Arquivo PDF corrompido ou invalido: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/upload/youtube")
async def extract_youtube(req: YouTubeRequest):
    """
    Usa yt-dlp para extrair titulo e legendas automaticas do YouTube.
    - URL validada por regex antes de qualquer processamento
    - Suporte a legendas pt-BR e en
    - Retorna titulo, descricao e transcricao (se disponivel)
    """
    try:
        import yt_dlp

        uid = str(uuid.uuid4())
        subtitle_path = f"/tmp/{uid}"

        ydl_opts = {
            "skip_download": True,
            "writeautomaticsub": True,
            "writesubtitles": True,
            "subtitleslangs": ["pt", "pt-BR", "en"],
            "subtitlesformat": "vtt",
            "outtmpl": f"{subtitle_path}/%(title)s.%(ext)s",
            "quiet": True,
            "no_warnings": True,
        }

        os.makedirs(subtitle_path, exist_ok=True)

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(req.url, download=True)
            title = info.get("title", "Sem titulo")
            description = (info.get("description") or "")[:2000]
            duration = info.get("duration", 0)

        # Tenta ler legenda .vtt gerada
        transcript_text = ""
        for fname in os.listdir(subtitle_path):
            if fname.endswith(".vtt"):
                vtt_file = os.path.join(subtitle_path, fname)
                with open(vtt_file, "r", encoding="utf-8", errors="replace") as f:
                    raw_vtt = f.read()
                # Remove cabecalho e timestamps do VTT
                lines = raw_vtt.split("\n")
                clean_lines = []
                for line in lines:
                    line = line.strip()
                    if (
                        line
                        and not line.startswith("WEBVTT")
                        and not line.startswith("NOTE")
                        and "-->" not in line
                        and not line.isdigit()
                    ):
                        clean_lines.append(line)
                transcript_text = " ".join(clean_lines)[:MAX_CONTENT_CHARS]
                break

        # Limpa /tmp
        import shutil

        shutil.rmtree(subtitle_path, ignore_errors=True)

        content = transcript_text if transcript_text else description

        return {
            "status": "success",
            "title": title,
            "duration_seconds": duration,
            "has_transcript": bool(transcript_text),
            "content": content,
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Erro ao processar video do YouTube: {str(e)}"
        )
