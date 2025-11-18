import { ChangeEvent, useState, useEffect } from "react";
import { NewNoteCard } from "./components/new-note-card";
import { NoteCard } from "./components/note-card";
import { LoginForm } from "./components/login-form";
import { RegisterForm } from "./components/register-form";
import { toast } from "sonner";
import { Dashboard } from "./components/dashboard";

interface Note {
  id: string;
  date: Date;
  content: string;
  titulo?: string;
  descricao?: string;
  status?: string;
  prioridade?: string;
}

interface DashboardData {
  total_tarefas: number;
  pendentes: number;
  em_progresso: number;
  concluidas: number;
  usuario: string;
}

type AuthState = "loggedOut" | "login" | "register" | "loggedIn";

export function App() {
  const [authState, setAuthState] = useState<AuthState>("loggedOut");
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);

  // Estados para filtros
  const [filtroStatus, setFiltroStatus] = useState<string>("Todos");
  const [filtroPrioridade, setFiltroPrioridade] = useState<string>("Todos");
  const [ordenacao, setOrdenacao] = useState<string>("recentes");

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

  // Verifica se já está logado ao carregar
  useEffect(() => {
    const savedToken = localStorage.getItem("authToken");
    if (savedToken) {
      setToken(savedToken);
      setAuthState("loggedIn");
      loadNotesFromAPI(savedToken);
    }
  }, []);

  // useEffect(() => {
  //   if (!token) return;

  //   const interval = setInterval(async () => {
  //     try {
  //       const response = await fetch(`${API_URL}/api/token-info`, {
  //         headers: { Authorization: `Bearer ${token}` },
  //       });

  //       const tokenInfo = await response.json();
  //       console.log("📊 Status do token:", tokenInfo);

  //       if (
  //         tokenInfo.status === "inválido" ||
  //         tokenInfo.expira_em_segundos <= 0
  //       ) {
  //         clearInterval(interval);
  //         handleLogout();
  //         toast.error("Sessão expirada! Faça login novamente.");
  //       } else {
  //         console.log(
  //           `Token válido - Expira em: ${tokenInfo.expira_em_segundos} segundos`
  //         );
  //       }
  //     } catch (error) {
  //       console.log("❌ Erro ao verificar token - fazendo logout");
  //       clearInterval(interval);
  //       handleLogout();
  //       toast.error("Erro de conexão. Faça login novamente.");
  //     }
  //   }, 10000); // Verifica a cada 10 segundos

  //   return () => {
  //     clearInterval(interval);
  //   };
  // }, [token, handleLogout]);

  async function loadNotesFromAPI(authToken: string) {
    try {
      const tasksResponse = await fetch(`${API_URL}/api/tasks`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      if (tasksResponse.ok) {
        const tasks = await tasksResponse.json();
        const apiNotes: Note[] = tasks.map((task: any) => {
          // CORREÇÃO DA DATA: Ajusta o fuso horário para Brasil
          const dataUTC = new Date(task.created_at);
          const dataBrasil = new Date(dataUTC.getTime() - 3 * 60 * 60 * 1000); // UTC-3

          return {
            id: task.id,
            date: dataBrasil,
            content: `${task.titulo} - ${task.descricao} [${task.status}]`,
            titulo: task.titulo,
            descricao: task.descricao,
            status: task.status,
            prioridade: task.prioridade,
          };
        });
        setNotes(apiNotes);
      } else {
        console.error("Erro ao carregar tarefas:", tasksResponse.status);
      }

      const dashboardResponse = await fetch(`${API_URL}/api/dashboard`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      if (dashboardResponse.ok) {
        const dashboardData = await dashboardResponse.json();
        setDashboard(dashboardData);
      } else {
        console.error("Erro ao carregar dashboard:", dashboardResponse.status);
      }
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      toast.error("Erro ao carregar dados do servidor");
    }
  }

  async function onStatusChange(noteId: string, newStatus: string) {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/tasks/${noteId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        await loadNotesFromAPI(token);
        toast.success("Status atualizado!");
      } else {
        const error = await response.json();
        toast.error(error.detail || "Erro ao atualizar status");
        await loadNotesFromAPI(token);
      }
    } catch (error) {
      toast.error("Erro de conexão");
      await loadNotesFromAPI(token);
    }
  }

  // FUNÇÃO ATUALIZAR NOTA
  async function onNoteUpdated(
    id: string,
    novoTitulo: string,
    novaDescricao: string,
    novaPrioridade: string
  ) {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          titulo: novoTitulo,
          descricao: novaDescricao,
          prioridade: novaPrioridade,
        }),
      });

      if (response.ok) {
        const updatedTask = await response.json();

        setNotes((prevNotes) =>
          prevNotes.map((note) =>
            note.id === id
              ? {
                  ...note,
                  content: `${updatedTask.titulo} - ${updatedTask.descricao} [${updatedTask.status}]`,
                  titulo: updatedTask.titulo,
                  descricao: updatedTask.descricao,
                  prioridade: updatedTask.prioridade,
                }
              : note
          )
        );

        // Recarrega o dashboard
        loadNotesFromAPI(token);
        toast.success("Tarefa atualizada com sucesso!");
      } else {
        const error = await response.json();
        toast.error(error.detail || "Erro ao atualizar tarefa");
      }
    } catch (error) {
      toast.error("Erro de conexão");
    }
  }

  function handleLoginSuccess(authToken: string) {
    setToken(authToken);
    setAuthState("loggedIn");
    loadNotesFromAPI(authToken);
  }

  function handleLogout() {
    localStorage.removeItem("authToken");
    setToken(null);
    setAuthState("loggedOut");
    setNotes([]);
    setDashboard(null);
    // Resetar filtros ao fazer logout
    setFiltroStatus("Todos");
    setFiltroPrioridade("Todos");
    setOrdenacao("recentes");
  }

  // FUNÇÃO CRIAR NOTA/TAREFA
  async function onNoteCreated(
    titulo: string,
    descricao: string,
    status: string,
    prioridade: string
  ) {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          titulo,
          descricao,
          status,
          prioridade,
        }),
      });

      if (response.ok) {
        const newTask = await response.json();

        const content = `${titulo} - ${descricao} [${status}]`;

        // CORREÇÃO DA DATA: Ajusta o fuso horário para Brasil
        const dataUTC = new Date(newTask.created_at);
        const dataBrasil = new Date(dataUTC.getTime() - 3 * 60 * 60 * 1000); // UTC-3

        const newNote: Note = {
          id: newTask.id,
          date: dataBrasil,
          content: content,
          titulo: titulo,
          descricao: descricao,
          status: status,
          prioridade: prioridade,
        };

        const notesArray = [newNote, ...notes];
        setNotes(notesArray);

        loadNotesFromAPI(token);
        toast.success("Tarefa criada com sucesso!");
      } else {
        const error = await response.json();
        toast.error(error.detail || "Erro ao criar tarefa");
      }
    } catch (error) {
      toast.error("Erro de conexão com o servidor");
    }
  }

  // FUNÇÃO EXCLUIR NOTA/TAREFA
  async function onNoteDeleted(id: string) {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const notesArray = notes.filter((note) => note.id !== id);
        setNotes(notesArray);

        loadNotesFromAPI(token);

        toast.success("Tarefa excluída com sucesso!");
      } else {
        const error = await response.json();
        toast.error(error.detail || "Erro ao excluir tarefa");
      }
    } catch (error) {
      toast.error("Erro de conexão com o servidor");
    }
  }

  // FUNÇÃO BUSCAR
  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    const query = event.target.value;
    setSearch(query);
  }

  // FUNÇÃO PARA LIMPAR FILTROS
  function limparFiltros() {
    setFiltroStatus("Todos");
    setFiltroPrioridade("Todos");
    setOrdenacao("recentes");
    setSearch("");
  }

  // FILTRAR E ORDENAR NOTAS
  const filteredNotes = notes
    .filter((note) => {
      // Filtro por busca
      const buscaMatch =
        search === "" ||
        note.content.toLocaleLowerCase().includes(search.toLocaleLowerCase()) ||
        note.titulo?.toLocaleLowerCase().includes(search.toLocaleLowerCase());

      // Filtro por status
      const statusMatch =
        filtroStatus === "Todos" || note.status === filtroStatus;

      // Filtro por prioridade
      const prioridadeMatch =
        filtroPrioridade === "Todos" || note.prioridade === filtroPrioridade;

      return buscaMatch && statusMatch && prioridadeMatch;
    })
    .sort((a, b) => {
      // Ordenação por data
      if (ordenacao === "recentes") {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      }
    });

  if (authState === "login") {
    return (
      <LoginForm
        onLoginSuccess={handleLoginSuccess}
        onBackToHome={() => setAuthState("loggedOut")}
      />
    );
  }

  if (authState === "register") {
    return (
      <RegisterForm
        onRegisterSuccess={() => setAuthState("login")}
        onSwitchToLogin={() => setAuthState("login")}
        onBackToHome={() => setAuthState("loggedOut")}
      />
    );
  }

  // RENDERIZAR APLICAÇÃO PRINCIPAL
  return (
    <div className="mx-auto max-w-6xl my-12 space-y-6 px-5">
      <div className="flex justify-between items-center">
        {token ? (
          <button
            onClick={handleLogout}
            className="bg-slate-600 px-4 py-2 rounded text-slate-200 hover:bg-slate-500"
          >
            Sair
          </button>
        ) : (
          <div className="space-x-2">
            <button
              onClick={() => setAuthState("login")}
              className="bg-lime-400 px-4 py-2 rounded text-lime-950 font-medium hover:bg-lime-500"
            >
              Entrar
            </button>
            <button
              onClick={() => setAuthState("register")}
              className="bg-slate-600 px-4 py-2 rounded text-slate-200 hover:bg-slate-500"
            >
              Cadastrar
            </button>
          </div>
        )}
      </div>

      {token ? (
        <>
          <Dashboard data={dashboard} />

          <form className="w-full">
            <input
              type="text"
              placeholder="Busque em suas tarefas..."
              className="mt-10 w-full bg-transparent text-3xl font-semibold tracking-tight outline-none placeholder:text-slate-500"
              onChange={handleSearch}
              value={search}
            />
          </form>

          <div className="h-px bg-slate-700" />

          {/* FILTROS */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-4 bg-slate-800 rounded-lg">
            <div className="flex flex-wrap gap-4">
              {/* FILTRO POR STATUS */}
              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300">Status</label>
                <select
                  value={filtroStatus}
                  onChange={(e) => setFiltroStatus(e.target.value)}
                  className="bg-slate-700 rounded px-3 py-2 text-slate-200 outline-none border border-slate-600 focus:border-lime-400"
                >
                  <option value="Todos">Todos</option>
                  <option value="Pendente">Pendente</option>
                  <option value="Em Progresso">Em Progresso</option>
                  <option value="Concluída">Concluída</option>
                </select>
              </div>

              {/* FILTRO POR PRIORIDADE */}
              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300">Prioridade</label>
                <select
                  value={filtroPrioridade}
                  onChange={(e) => setFiltroPrioridade(e.target.value)}
                  className="bg-slate-700 rounded px-3 py-2 text-slate-200 outline-none border border-slate-600 focus:border-lime-400"
                >
                  <option value="Todos">Todas</option>
                  <option value="Baixa">Baixa</option>
                  <option value="Média">Média</option>
                  <option value="Alta">Alta</option>
                </select>
              </div>

              {/* ORDENAÇÃO */}
              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300">Ordenar por</label>
                <select
                  value={ordenacao}
                  onChange={(e) => setOrdenacao(e.target.value)}
                  className="bg-slate-700 rounded px-3 py-2 text-slate-200 outline-none border border-slate-600 focus:border-lime-400"
                >
                  <option value="recentes">Mais recentes</option>
                  <option value="antigas">Mais antigas</option>
                </select>
              </div>
            </div>

            {/* BOTÃO LIMPAR FILTROS */}
            <button
              onClick={limparFiltros}
              className="bg-slate-600 px-4 py-2 rounded text-slate-200 hover:bg-slate-500 text-sm mt-6 sm:mt-0"
            >
              Limpar Filtros
            </button>
          </div>

          {/* CONTADOR DE RESULTADOS */}
          <div className="text-slate-400 text-sm">
            {filteredNotes.length}{" "}
            {filteredNotes.length === 1
              ? "tarefa encontrada"
              : "tarefas encontradas"}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[250px]">
            <NewNoteCard onNoteCreated={onNoteCreated} disabled={!token} />

            {filteredNotes.map((note) => {
              return (
                <NoteCard
                  onNoteDeleted={onNoteDeleted}
                  onStatusChange={onStatusChange}
                  onNoteUpdated={onNoteUpdated}
                  key={note.id}
                  note={note}
                />
              );
            })}
          </div>
        </>
      ) : (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-slate-200 mb-4">
            Bem-vindo ao Gerenciador de Tarefas
          </h2>
          <p className="text-slate-400">
            Faça login ou cadastre-se para começar a gerenciar suas tarefas
          </p>
        </div>
      )}
    </div>
  );
}
