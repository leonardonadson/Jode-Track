## Backend local com SQLite

Para testar o backend local sem depender do banco remoto/Postgres, use SQLite:

```bash
cd backend
cp .env.sqlite.example .env
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/alembic upgrade head
.venv/bin/uvicorn main:app --reload
```

O arquivo local criado por padrão é `backend/jodetrack.local.db`.

Para o frontend local apontar para esse backend:

```bash
cd front
VITE_API_URL=http://127.0.0.1:8000 npm run dev
```

SQLite é apenas para desenvolvimento/testes locais. Em produção, mantenha Postgres e um CORS restrito aos domínios reais do frontend.
