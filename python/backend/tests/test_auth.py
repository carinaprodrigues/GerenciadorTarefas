import pytest
from fastapi import HTTPException
from crud import criar_usuario, autenticar_usuario, get_usuario_por_email
from schemas import UsuarioCreate
from database import SessionLocal

def test_criar_usuario_valido():
    #Testa criação de usuário com dados válidos
    db = SessionLocal()
    try:
        usuario_data = UsuarioCreate(
            nome="Usuario Teste",
            email="teste@teste.com",
            senha="Senha123"
        )
        usuario = criar_usuario(db, usuario_data)
        assert usuario.nome == "Usuario Teste"
        assert usuario.email == "teste@teste.com"
        assert usuario.senha != "Senha123"  
    finally:
        db.close()

def test_criar_usuario_email_duplicado():
    #Testa que email duplicado é rejeitado
    db = SessionLocal()
    try:
        usuario_data = UsuarioCreate(
            nome="Usuario Teste",
            email="duplicado@teste.com",
            senha="Senha123"
        )
        # Cria primeiro usuário
        criar_usuario(db, usuario_data)
        
        # Tenta criar com mesmo email
        with pytest.raises(HTTPException) as exc_info:
            criar_usuario(db, usuario_data)
        assert exc_info.value.status_code == 400
        assert "Email já registrado" in exc_info.value.detail
    finally:
        db.close()

def test_criar_usuario_senha_curta():
    #Testa validação de senha muito curta
    db = SessionLocal()
    try:
        usuario_data = UsuarioCreate(
            nome="Usuario Teste",
            email="teste2@teste.com",
            senha="123"  # Senha muito curta
        )
        with pytest.raises(HTTPException) as exc_info:
            criar_usuario(db, usuario_data)
        assert exc_info.value.status_code == 400
        assert "senha" in exc_info.value.detail.lower()
    finally:
        db.close()

def test_autenticar_usuario_senha_incorreta():
    #Testa autenticação com senha errada
    db = SessionLocal()
    try:
        # Primeiro cria o usuário
        usuario_data = UsuarioCreate(
            nome="Usuario Teste",
            email="teste3@teste.com",
            senha="Senha123"
        )
        criar_usuario(db, usuario_data)
        
        # Tenta autenticar com senha errada
        usuario = autenticar_usuario(db, "teste3@teste.com", "SenhaErrada")
        assert usuario is False
    finally:
        db.close()