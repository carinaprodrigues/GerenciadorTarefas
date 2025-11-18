from sqlalchemy.orm import Session
import models, schemas, auth
from fastapi import HTTPException, status

# CRUD PARA USUÁRIOS
def get_usuario_por_email(db: Session, email: str):
    return db.query(models.Usuario).filter(models.Usuario.email == email).first()

def criar_usuario(db: Session, usuario: schemas.UsuarioCreate):
    try:
        # Verificar se email já existe
        db_usuario = get_usuario_por_email(db, email=usuario.email)
        if db_usuario:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email já registrado"
            )
        
        # Validar senha
        if len(usuario.senha) < 8:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Senha deve ter pelo menos 8 caracteres"
            )
        
        # Validar nome
        if len(usuario.nome) < 3:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Nome deve ter pelo menos 3 caracteres"
            )
        
        hashed_password = auth.gerar_hash_senha(usuario.senha)
        
        db_usuario = models.Usuario(
            nome=usuario.nome,
            email=usuario.email,
            senha=hashed_password
        )
        
        db.add(db_usuario)
        db.commit()
        db.refresh(db_usuario)
        return db_usuario
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro interno: {str(e)}"
        )

def autenticar_usuario(db: Session, email: str, senha: str):
    usuario = get_usuario_por_email(db, email)
    if not usuario:
        return False
    if not auth.verificar_senha(senha, usuario.senha):
        return False
    return usuario

# CRUD PARA TAREFAS
def criar_tarefa(db: Session, tarefa: schemas.TarefaCreate, usuario_id: str):
    if len(tarefa.titulo) < 3:
        raise HTTPException(status_code=400, detail="Título muito curto")
    if len(tarefa.descricao) < 10:
        raise HTTPException(status_code=400, detail="Descrição muito curta")
    
    db_tarefa = models.Tarefa(
        **tarefa.dict(),
        criador_id=usuario_id
    )
    
    db.add(db_tarefa)
    db.commit()
    db.refresh(db_tarefa)
    return db_tarefa

def listar_tarefas_usuario(db: Session, usuario_id: str):
    return db.query(models.Tarefa).filter(models.Tarefa.criador_id == usuario_id).all()

def get_tarefa_por_id(db: Session, tarefa_id: str, usuario_id: str):
    return db.query(models.Tarefa).filter(
        models.Tarefa.id == tarefa_id,
        models.Tarefa.criador_id == usuario_id
    ).first()

def atualizar_tarefa(db: Session, tarefa_id: str, tarefa_update: dict, usuario_id: str):
    db_tarefa = get_tarefa_por_id(db, tarefa_id, usuario_id)
    if not db_tarefa:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tarefa não encontrada"
        )
    
    # VALIDAÇÃO DO FLUXO DE STATUS
    if 'status' in tarefa_update:
        status_atual = db_tarefa.status
        novo_status = tarefa_update['status']
        
        # Regra: Concluída não pode voltar
        if status_atual == "Concluída" and novo_status != "Concluída":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Tarefa concluída não pode ter status alterado"
            )
        
        # Fluxo válido: Pendente → Em Progresso → Concluída
        fluxo_valido = {
            "Pendente": ["Em Progresso", "Concluída"],
            "Em Progresso": ["Concluída"],
            "Concluída": []
        }
        
        if novo_status not in fluxo_valido[status_atual]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Transição de status inválida: {status_atual} → {novo_status}"
            )
    
    # Atualizar campos
    for campo, valor in tarefa_update.items():
        setattr(db_tarefa, campo, valor)
    
    db.commit()
    db.refresh(db_tarefa)
    return db_tarefa

def deletar_tarefa(db: Session, tarefa_id: str, usuario_id: str):
    db_tarefa = get_tarefa_por_id(db, tarefa_id, usuario_id)
    if not db_tarefa:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tarefa não encontrada"
        )
    
    db.delete(db_tarefa)
    db.commit()
    return {"message": "Tarefa deletada com sucesso"}