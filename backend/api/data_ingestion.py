from fastapi import APIRouter, UploadFile, File, HTTPException
import PyPDF2
import yt_dlp
import os
import uuid

router = APIRouter()

@router.post("/upload/document")
async def upload_document(file: UploadFile = File(...)):
    """
    Endpoint para ingestão de PDFs e extração textual básica.
    """
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Somente arquivos PDF são suportados no momento.")
    
    try:
        pdf_reader = PyPDF2.PdfReader(file.file)
        extracted_text = ""
        for page in pdf_reader.pages:
            text = page.extract_text()
            if text:
                extracted_text += text + "\n"
        
        return {
            "status": "success",
            "filename": file.filename,
            "content": extracted_text[:5000] # Limitando por segurança inicial
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/upload/youtube")
async def extract_youtube(url: str):
    """
    Usa yt-dlp para extrair título e tentar baixar legendas automáticas como 'texto' do vídeo.
    """
    try:
        uid = str(uuid.uuid4())
        ydl_opts = {
            'skip_download': True,
            'writeautomaticsub': True,
            'subtitleslangs': ['pt', 'en'],
            'outtmpl': f'/tmp/{uid}_%(title)s.%(ext)s',
            'quiet': True
        }
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            title = info.get('title', 'Unknown Title')
            description = info.get('description', '')
            
            # TODO: Ler a legenda .vtt e limpar para texto.
            # Por enquanto retornamos a description como texto básico se a legenda falhar.
            
            return {
                "status": "success",
                "title": title,
                "content": description[:4000] # mock
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
