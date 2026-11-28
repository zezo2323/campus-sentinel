import asyncio, contextlib
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
import jwt as pyjwt
from app.db import Base, engine
from app import models  # noqa
from app.seed import seed
from app.ws import manager, simulator
from app.security import decode_token
from app.routers import auth, core, alerts, actions, misc

@contextlib.asynccontextmanager
async def lifespan(app):
    Base.metadata.create_all(bind=engine)
    try: seed()
    except Exception as e: print(f"seed error: {e}")
    task=asyncio.create_task(simulator())
    yield
    task.cancel()
    with contextlib.suppress(asyncio.CancelledError): await task

app=FastAPI(title="Campus Sentinel API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(auth.router); app.include_router(core.router); app.include_router(alerts.router); app.include_router(actions.router); app.include_router(misc.router)

@app.get("/api/health")
def health(): return {"status":"ok","service":"campus-sentinel"}

@app.websocket("/ws")
async def ws_endpoint(websocket: WebSocket, token: str = Query(default="")):
    try:
        payload=decode_token(token)
        if payload.get("type")!="access": raise Exception()
    except Exception:
        try:
            await websocket.accept()
            await websocket.close(code=4401)
        except Exception: pass
        return
    await manager.connect(websocket)
    try:
        while True: await websocket.receive_text()
    except WebSocketDisconnect: manager.disconnect(websocket)
    except Exception: manager.disconnect(websocket)
