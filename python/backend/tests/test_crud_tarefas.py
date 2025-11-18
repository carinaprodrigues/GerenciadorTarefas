import pytest
from fastapi import HTTPException
from crud import criar_tarefa, listar_tarefas_usuario, get_tarefa_por_id, atualizar_tarefa, deletar_tarefa
from schemas import TarefaCreate
from database import SessionLocal

@pytest.fixture(scope="module")
def db():
    return SessionLocal()

@pytest.fixture(scope="module")
def usuario_id(db):
    from crud import criar_usuario
    from schemas import UsuarioCreate
    usuario_data = UsuarioCreate(
        nome="Usuario Tarefa Teste",
        email="joao@teste.com",
        senha="Senha123"
    )
    usuario = criar_usuario(db, usuario_data)
    return usuario.id

def test_criar_tarefa(usuario_id):
    db = SessionLocal()
    try:
        tarefa_data = TarefaCreate(
            titulo="Tarefa Teste",
            descricao="Descrição da tarefa teste",
            prioridade="Alta"
        )
        tarefa = criar_tarefa(db, tarefa_data, usuario_id)
        assert tarefa.titulo == "Tarefa Teste"
        assert tarefa.descricao == "Descrição da tarefa teste"
        assert tarefa.prioridade == "Alta"
        assert tarefa.status == "Pendente"
        assert tarefa.criador_id == usuario_id
    finally:
        db.close()

def test_listar_tarefas_usuario(usuario_id):
    db = SessionLocal()
    try:
        tarefas = listar_tarefas_usuario(db, usuario_id)
        assert len(tarefas) >= 1
    finally:
        db.close()

def test_get_tarefa_por_id(usuario_id):
    db = SessionLocal()
    try:
        # Primeiro cria uma tarefa
        tarefa_data = TarefaCreate(
            titulo="Tarefa para buscar",
            descricao="Descrição da tarefa para buscar",
            prioridade="Média"
        )
        tarefa = criar_tarefa(db, tarefa_data, usuario_id)
        # Agora busca pela id
        tarefa_buscada = get_tarefa_por_id(db, tarefa.id, usuario_id)
        assert tarefa_buscada.id == tarefa.id
        assert tarefa_buscada.titulo == "Tarefa para buscar"
    finally:
        db.close()

def test_atualizar_tarefa(usuario_id):
    db = SessionLocal()
    try:
        # Cria uma tarefa
        tarefa_data = TarefaCreate(
            titulo="Tarefa para atualizar",
            descricao="Descrição da tarefa para atualizar",
            prioridade="Baixa"
        )
        tarefa = criar_tarefa(db, tarefa_data, usuario_id)
        # Atualiza a tarefa
        tarefa_atualizada = atualizar_tarefa(db, tarefa.id, {"titulo": "Novo Título"}, usuario_id)
        assert tarefa_atualizada.titulo == "Novo Título"
    finally:
        db.close()

def test_deletar_tarefa(usuario_id):
    db = SessionLocal()
    try:
        # Cria uma tarefa
        tarefa_data = TarefaCreate(
            titulo="Tarefa para deletar",
            descricao="Descrição da tarefa para deletar",
            prioridade="Média"
        )
        tarefa = criar_tarefa(db, tarefa_data, usuario_id)
        # Deleta a tarefa
        result = deletar_tarefa(db, tarefa.id, usuario_id)
        assert result["message"] == "Tarefa deletada com sucesso"
        # Verifica que a tarefa não existe mais
        tarefa_deletada = get_tarefa_por_id(db, tarefa.id, usuario_id)
        assert tarefa_deletada is None
    finally:
        db.close()