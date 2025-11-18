import pytest
from fastapi import HTTPException
from crud import criar_tarefa, atualizar_tarefa
from schemas import TarefaCreate
from database import SessionLocal

def test_criar_tarefa_titulo_curto():
    db = SessionLocal()
    try:
        tarefa_data = TarefaCreate(
            titulo="AB",  # Título muito curto
            descricao="Descrição válida",
            prioridade="Média"
        )
        with pytest.raises(HTTPException) as exc_info:
            criar_tarefa(db, tarefa_data, "usuario_id")
        assert exc_info.value.status_code == 400
        assert "título" in exc_info.value.detail.lower()
    finally:
        db.close()

def test_criar_tarefa_descricao_curta():
    db = SessionLocal()
    try:
        tarefa_data = TarefaCreate(
            titulo="Título válido",
            descricao="Curta",  # Descrição muito curta
            prioridade="Média"
        )
        with pytest.raises(HTTPException) as exc_info:
            criar_tarefa(db, tarefa_data, "usuario_id")
        assert exc_info.value.status_code == 400
        assert "descrição" in exc_info.value.detail.lower()
    finally:
        db.close()

def test_atualizar_tarefa_status_invalido():
    db = SessionLocal()
    try:
        # Primeiro cria uma tarefa
        tarefa_data = TarefaCreate(
            titulo="Tarefa para testar status",
            descricao="Descrição válida",
            prioridade="Média"
        )
        tarefa = criar_tarefa(db, tarefa_data, "usuario_id")
        # Tenta atualizar para status inválido
        with pytest.raises(HTTPException) as exc_info:
            atualizar_tarefa(db, tarefa.id, {"status": "Status Inexistente"}, "usuario_id")
        assert exc_info.value.status_code == 400
    finally:
        db.close()

def test_atualizar_tarefa_fluxo_status():
    db = SessionLocal()
    try:
        # Cria uma tarefa
        tarefa_data = TarefaCreate(
            titulo="Tarefa para testar fluxo",
            descricao="Descrição válida",
            prioridade="Média"
        )
        tarefa = criar_tarefa(db, tarefa_data, "usuario_id")
        # Atualiza de Pendente para Em Progresso (válido)
        tarefa = atualizar_tarefa(db, tarefa.id, {"status": "Em Progresso"}, "usuario_id")
        assert tarefa.status == "Em Progresso"
        # Atualiza de Em Progresso para Concluída (válido)
        tarefa = atualizar_tarefa(db, tarefa.id, {"status": "Concluída"}, "usuario_id")
        assert tarefa.status == "Concluída"
        # Tenta voltar de Concluída para Em Progresso (inválido)
        with pytest.raises(HTTPException) as exc_info:
            atualizar_tarefa(db, tarefa.id, {"status": "Em Progresso"}, "usuario_id")
        assert exc_info.value.status_code == 400
    finally:
        db.close()