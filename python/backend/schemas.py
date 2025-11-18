from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class UsuarioBase(BaseModel):
    nome: str
    email: EmailStr

class UsuarioCreate(UsuarioBase):
    senha: str

class UsuarioResponse(UsuarioBase):
    id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class TarefaBase(BaseModel):
    titulo: str
    descricao: str

class TarefaCreate(TarefaBase):
    prioridade: str = "Média"

class TarefaResponse(TarefaBase):
    id: str
    status: str
    prioridade: str
    criador_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class Login(BaseModel):
    email: EmailStr
    senha: str

class TarefaUpdate(BaseModel):
    titulo: Optional[str] = None
    descricao: Optional[str] = None
    status: Optional[str] = None
    prioridade: Optional[str] = None