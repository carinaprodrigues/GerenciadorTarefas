# Gerenciador de Tarefas

Sistema completo de gerenciamento de tarefas com autenticação JWT.

### Interface de Cadastro e Login

![Cadastro e Login](./img/Login.png)

### Dashboard e Tarefas

![Tela Inicial](./img/TelaInicial.png)

### Edição de Tarefas

![Editar Tarefas](./img/Edicao.png)

## Tecnologias

### Frontend

- **React** com TypeScript
- **Vite**
- **Tailwind CSS** com PostCSS para estilização
- **Vercel** para deploy (configurado)

### Backend

- **Python** com FastAPI
- **SQLite** com SQLAlchemy ORM
- **JWT** para autenticação

### DevOps & Ferramentas

- **Docker** e Docker Compose
- **Git** e GitHub
- **NPM** para pacotes frontend
- **VS Code** como editor

## Como Executar

```bash
# Primeira vez
docker compose up --build

### URLs Importantes
- Backend: http://localhost:8000
- Frontend: http://localhost:3000

# Execuções normais
docker compose up


#Foram realizados testes unitários com os seguintes comando:

- pip install pytest
- PYTHONPATH=/app pytest tests/ -v

#Todos os 13 testes passaram e estão funcionando

tests/test_auth.py::test_criar_usuario_valido PASSED
tests/test_auth.py::test_criar_usuario_email_duplicado PASSED
tests/test_auth.py::test_criar_usuario_senha_curta PASSED
tests/test_auth.py::test_autenticar_usuario_senha_incorreta PASSED
tests/test_crud_tarefas.py::test_criar_tarefa PASSED
tests/test_crud_tarefas.py::test_listar_tarefas_usuario PASSED
tests/test_crud_tarefas.py::test_get_tarefa_por_id PASSED
tests/test_crud_tarefas.py::test_atualizar_tarefa PASSED
tests/test_crud_tarefas.py::test_deletar_tarefa PASSED
tests/test_validacoes.py::test_criar_tarefa_titulo_curto PASSED
tests/test_validacoes.py::test_criar_tarefa_descricao_curta PASSED
tests/test_validacoes.py::test_atualizar_tarefa_status_invalido PASSED
tests/test_validacoes.py::test_atualizar_tarefa_fluxo_status PASSED


```
