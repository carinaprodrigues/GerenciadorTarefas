from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from datetime import datetime
import uuid
from database import Base

class Usuario(Base):
    __tablename__ = "usuarios"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    nome = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    senha = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Tarefa(Base):
    __tablename__ = "tarefas"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    titulo = Column(String(100), nullable=False)
    descricao = Column(Text, nullable=False)
    status = Column(String(20), default="Pendente")
    prioridade = Column(String(20), default="Média")
    criador_id = Column(String, ForeignKey("usuarios.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)