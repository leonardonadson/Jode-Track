from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.routers.auth import router as auth_router
from app.api.v1.routers.cliente import router as cliente_router
from app.api.v1.routers.usuario import router as usuario_router
from app.api.v1.routers.projeto import router as projeto_router
from app.api.v1.routers.registro_horas import router as registro_horas_router
from app.api.v1.routers.dashboard import router as dashboard_router
from app.api.v1.routers.relatorio import router as relatorio_router
from app.api.v1.routers.atividade import router as atividade_router
from app.core.config.config import settings

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("INIT: Servidor e banco de dados iniciados")
    yield
    print("DOWN: Servidor e banco de dados encerrados")

app = FastAPI(
    title="Jode Track API", 
    description="API de Gestão para Freelancers de TI", 
    version="0.1.0", 
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"] + settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/", tags=["Status"])
async def status():
    return {
        "status": "ok",
        "message": "Jode Track API respondendo corretamente",
    }

app.include_router(auth_router)
app.include_router(cliente_router)
app.include_router(usuario_router)
app.include_router(projeto_router)
app.include_router(registro_horas_router)
app.include_router(dashboard_router)
app.include_router(relatorio_router)
app.include_router(atividade_router)
