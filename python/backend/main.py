from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models, schemas, auth, crud
from database import engine, get_db
from fastapi.security import HTTPAuthorizationCredentials

from datetime import datetime
import time
from jose import jwt, JWTError  
from auth import SECRET_KEY, ALGORITHM

import logging
import traceback

# Configurar logging detalhado
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger("uvicorn.error")

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="PonteTech Tasks API")

# ROTA DE TESTE 
@app.post("/api/test")
def test_endpoint():
    return {"message": "TESTE OK - API funcionando"}

# REGISTER 
@app.post("/api/auth/register", response_model=schemas.UsuarioResponse)
def register(usuario: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    try:
        return crud.criar_usuario(db=db, usuario=usuario)
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro interno: {str(e)}"
        )

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# HEALTH CHECK
@app.get("/")
def read_root():
    return {"message": "API PonteTech Tasks funcionando! 🚀"}

@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    return {"status": "healthy", "database": "connected"}

# AUTENTICAÇÃO
@app.post("/api/auth/register", response_model=schemas.UsuarioResponse)
def register(usuario: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    try:
        return crud.criar_usuario(db=db, usuario=usuario)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro interno: {str(e)}"
        )

@app.post("/api/auth/login", response_model=schemas.Token)
def login(credenciais: schemas.Login, db: Session = Depends(get_db)):
    usuario = crud.autenticar_usuario(db, credenciais.email, credenciais.senha)
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou senha incorretos"
        )
    
    access_token = auth.criar_token_acesso({"sub": usuario.id})
    return {"access_token": access_token, "token_type": "bearer"}

# TAREFAS
@app.get("/api/tasks", response_model=list[schemas.TarefaResponse])
def listar_tarefas(
    status: str = None,
    prioridade: str = None,
    db: Session = Depends(get_db),
    usuario_atual: models.Usuario = Depends(auth.get_usuario_atual)
):
    query = db.query(models.Tarefa).filter(models.Tarefa.criador_id == usuario_atual.id)
    
    if status:
        query = query.filter(models.Tarefa.status == status)
    if prioridade:
        query = query.filter(models.Tarefa.prioridade == prioridade)
    
    tarefas = query.order_by(models.Tarefa.created_at.desc()).all()
    return tarefas

@app.post("/api/tasks", response_model=schemas.TarefaResponse)
def criar_tarefa(
    tarefa: schemas.TarefaCreate,
    db: Session = Depends(get_db),
    usuario_atual: models.Usuario = Depends(auth.get_usuario_atual)
):
    return crud.criar_tarefa(db=db, tarefa=tarefa, usuario_id=usuario_atual.id)

@app.get("/api/tasks/{tarefa_id}", response_model=schemas.TarefaResponse)
def get_tarefa(
    tarefa_id: str,
    db: Session = Depends(get_db),
    usuario_atual: models.Usuario = Depends(auth.get_usuario_atual)
):
    tarefa = crud.get_tarefa_por_id(db, tarefa_id, usuario_atual.id)
    if not tarefa:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tarefa não encontrada"
        )
    return tarefa

@app.put("/api/tasks/{tarefa_id}", response_model=schemas.TarefaResponse)
def atualizar_tarefa(
    tarefa_id: str,
    tarefa_update: schemas.TarefaUpdate,
    db: Session = Depends(get_db),
    usuario_atual: models.Usuario = Depends(auth.get_usuario_atual)
):
    return crud.atualizar_tarefa(
        db=db, 
        tarefa_id=tarefa_id, 
        tarefa_update=tarefa_update.dict(exclude_unset=True),
        usuario_id=usuario_atual.id
    )

@app.delete("/api/tasks/{tarefa_id}")
def deletar_tarefa(
    tarefa_id: str,
    db: Session = Depends(get_db),
    usuario_atual: models.Usuario = Depends(auth.get_usuario_atual)
):
    return crud.deletar_tarefa(db=db, tarefa_id=tarefa_id, usuario_id=usuario_atual.id)

# DASHBOARD
@app.get("/api/dashboard")
def get_dashboard(
    db: Session = Depends(get_db),
    usuario_atual: models.Usuario = Depends(auth.get_usuario_atual)
):
    tarefas = crud.listar_tarefas_usuario(db=db, usuario_id=usuario_atual.id)
    
    total = len(tarefas)
    pendentes = len([t for t in tarefas if t.status == "Pendente"])
    em_progresso = len([t for t in tarefas if t.status == "Em Progresso"])
    concluidas = len([t for t in tarefas if t.status == "Concluída"])
    
    return {
        "total_tarefas": total,
        "pendentes": pendentes,
        "em_progresso": em_progresso,
        "concluidas": concluidas,
        "usuario": usuario_atual.nome
    }

@app.get("/api/token-info")
def token_info(credentials: HTTPAuthorizationCredentials = Depends(auth.security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        exp_timestamp = payload.get("exp")
        current_time = time.time()
        time_remaining = exp_timestamp - current_time
        
        return {
            "status": "válido",
            "expira_em_segundos": max(0, int(time_remaining)),
            "expira_em_minutos": round(time_remaining / 60, 2),
            "expiracao_human": datetime.fromtimestamp(exp_timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            "tempo_atual": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "usuario_id": payload.get("sub")
        }
    except JWTError as e:
        return {"status": "inválido", "erro": str(e)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)