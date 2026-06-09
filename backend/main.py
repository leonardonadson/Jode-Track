from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.routers.auth import router as auth_router
from app.api.v1.routers.cliente import router as cliente_router
from app.db.session import create_db_and_tables

@asynccontextmanager
async def lifespan(app: FastAPI):
    await create_db_and_tables()
    print("INIT: Servidor e banco de dados iniciados")
    yield
    print("DOWN: Servidor e banco de dados encerrados")

app = FastAPI(
    title="Jode Track API", 
    description="API de Gestão para Freelancers de TI", 
    version="0.1.0", 
    lifespan=lifespan
)

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(cliente_router)
