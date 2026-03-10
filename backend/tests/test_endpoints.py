import pytest
import httpx
import asyncio
from main import app

def test_health_check():
    async def run_test():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.get("/api/health")
            assert response.status_code == 200
            assert response.json() == {"status": "ok", "message": "AI Study Hub Backend is running gracefully! 🚀"}
    asyncio.run(run_test())

def test_ai_engine_mock():
    async def run_test():
        payload = {
            "content": "A Inteligência Artificial é a capacidade de dispositivos eletrônicos de funcionar de uma maneira que lembra o pensamento humano.",
            "mode": "summary"
        }
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post("/api/ai/process", json=payload)
            assert response.status_code == 200
            data = response.json()
            assert data["status"] == "success"
            assert "result" in data
    asyncio.run(run_test())


