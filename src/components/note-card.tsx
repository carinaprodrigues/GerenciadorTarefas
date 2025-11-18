import * as Dialog from "@radix-ui/react-dialog";
import { X, Edit, Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface NoteCardProps {
  note: {
    id: string;
    date: Date;
    content: string;
    titulo?: string;
    descricao?: string;
    status?: string;
    prioridade?: string;
  };
  onNoteDeleted: (id: string) => void;
  onStatusChange: (id: string, newStatus: string) => void;
  onNoteUpdated: (
    id: string,
    novoTitulo: string,
    novaDescricao: string,
    novaPrioridade: string
  ) => void;
}

export function NoteCard({
  note,
  onNoteDeleted,
  onStatusChange,
  onNoteUpdated,
}: NoteCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Extrair dados da nota
  const extractData = (content: string) => {
    try {
      if (note.titulo && note.descricao && note.status && note.prioridade) {
        return {
          titulo: note.titulo,
          descricao: note.descricao,
          status: note.status,
          prioridade: note.prioridade,
        };
      }

      const statusMatch = content.match(/\[(.*?)\]/);
      let contentWithoutStatus = content.replace(/ \[.*?\]/, "").trim();

      let titulo = contentWithoutStatus;
      let descricao = "";
      let prioridade = "Média";

      if (contentWithoutStatus.includes(" - ")) {
        const parts = contentWithoutStatus.split(" - ");
        titulo = parts[0] || "";
        descricao = parts.slice(1).join(" - ") || "";
      }

      return {
        titulo,
        descricao,
        status: statusMatch ? statusMatch[1] : "Pendente",
        prioridade,
      };
    } catch (error) {
      console.error("Erro ao extrair dados da nota:", error);
      return {
        titulo: "Título não disponível",
        descricao: "Descrição não disponível",
        status: "Pendente",
        prioridade: "Média",
      };
    }
  };

  const { titulo, descricao, status, prioridade } = extractData(note.content);

  const [editTitulo, setEditTitulo] = useState(titulo);
  const [editDescricao, setEditDescricao] = useState(descricao);
  const [editPrioridade, setEditPrioridade] = useState(prioridade);
  const [currentStatus, setCurrentStatus] = useState(status);

  // FUNÇÃO PARA FORMATAR DATA
  const formatarData = (data: Date) => {
    return data.toLocaleDateString("pt-BR");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pendente":
        return "bg-yellow-500";
      case "Em Progresso":
        return "bg-blue-500";
      case "Concluída":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  const formatarDataHora = (data: Date) => {
    return data.toLocaleString("pt-BR");
  };

  const getPrioridadeColor = (prioridade: string) => {
    switch (prioridade) {
      case "Baixa":
        return "bg-gray-400";
      case "Média":
        return "bg-gray-400";
      case "Alta":
        return "bg-gray-500";
      default:
        return "bg-gray-500";
    }
  };

  // Função para retornar o texto da prioridade
  const getPrioridadeTexto = (prioridade: string) => {
    switch (prioridade) {
      case "Baixa":
        return "Baixa";
      case "Média":
        return "Média";
      case "Alta":
        return "Alta";
      default:
        return "Média";
    }
  };

  // Função para verificar se uma opção de status deve estar desabilitada
  const isOptionDisabled = (optionStatus: string) => {
    const statusOrder = ["Pendente", "Em Progresso", "Concluída"];
    const currentIndex = statusOrder.indexOf(currentStatus);
    const optionIndex = statusOrder.indexOf(optionStatus);
    // Desabilita se a opção for anterior ao status atual
    return optionIndex < currentIndex;
  };

  const handleStatusChange = async (newStatus: string) => {
    // Se a nova opção for desabilitada, não faz nada
    if (isOptionDisabled(newStatus)) {
      toast.error("Não é possível retroceder o status da tarefa");
      return;
    }

    // Atualiza o estado local
    setCurrentStatus(newStatus);

    // Chama a função para atualizar no backend
    try {
      await onStatusChange(note.id, newStatus);
    } catch (error) {
      // Em caso de erro, reverte o estado local e recarrega os dados
      setCurrentStatus(status);
      toast.error("Erro ao atualizar status");
    }
  };

  const handleSaveEdit = () => {
    if (editTitulo.trim() === "") {
      toast.error("O título não pode estar vazio");
      return;
    }

    if (editTitulo.length < 3 || editTitulo.length > 100) {
      toast.error("O título deve ter entre 3 e 100 caracteres");
      return;
    }

    if (editDescricao.trim() === "") {
      toast.error("A descrição não pode estar vazia");
      return;
    }

    if (editDescricao.length < 10 || editDescricao.length > 500) {
      toast.error("A descrição deve ter entre 10 e 500 caracteres");
      return;
    }

    onNoteUpdated(note.id, editTitulo, editDescricao, editPrioridade);
    setIsEditing(false);
    toast.success("Tarefa atualizada!");
  };

  const handleCancelEdit = () => {
    setEditTitulo(titulo);
    setEditDescricao(descricao);
    setEditPrioridade(prioridade);
    setIsEditing(false);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setIsEditing(false);
    setEditTitulo(titulo);
    setEditDescricao(descricao);
    setEditPrioridade(prioridade);
  };

  return (
    <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Dialog.Trigger className="rounded-md text-left bg-slate-800 flex flex-col p-5 gap-3 overflow-hidden relative hover:ring-2 hover:ring-slate-600 focus-visible:ring-2 focus-visible:ring-lime-400 outline-none">
        <div className="flex justify-between items-start">
          <span className="text-sm font-medium text-slate-200">{titulo}</span>
          <span
            className={`text-xs px-2 py-1 rounded-full text-white ${getStatusColor(
              currentStatus
            )}`}
          >
            {currentStatus}
          </span>
        </div>

        {descricao && (
          <p className="text-sm leading-6 text-slate-400 line-clamp-2">
            {descricao}
          </p>
        )}

        {/* PRIORIDADE - INFERIOR ESQUERDA */}
        <div className="absolute bottom-2 left-2">
          <span
            className={`text-xs px-2 py-1 rounded-full text-white ${getPrioridadeColor(
              prioridade
            )}`}
          >
            {getPrioridadeTexto(prioridade)}
          </span>
        </div>

        {/* DATA DE CRIAÇÃO - INFERIOR DIREITA */}
        <div className="absolute bottom-2 right-2 text-xs text-slate-500">
          {formatarData(note.date)}
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/60 to-black/0 pointer-events-none" />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="inset-0 fixed bg-black/50" />
        <Dialog.Content className="fixed overflow-hidden inset-0 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-[640px] w-full md:h-[80vh] bg-slate-700 md:rounded-md flex flex-col outline-none">
          <Dialog.Close
            className="absolute right-0 top-0 bg-slate-800 p-1.5 text-slate-400 hover:text-slate-100 rounded-es-md z-10"
            onClick={handleDialogClose}
          >
            <X className="size-5" />
          </Dialog.Close>

          <div className="flex flex-col h-full">
            {/* CABEÇALHO COM BOTÃO EDITAR */}
            <div className="flex justify-between items-center p-5 border-b border-slate-600">
              <h3 className="text-lg font-medium text-slate-200">
                {isEditing ? "Editando Tarefa" : "Detalhes da Tarefa"}
              </h3>

              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 bg-slate-600 px-3 py-1 rounded text-slate-200 hover:bg-slate-500 text-sm"
                >
                  <Edit className="size-4" />
                  Editar
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleCancelEdit}
                    className="px-3 py-1 rounded text-slate-200 hover:bg-slate-600 text-sm border border-slate-500"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="flex items-center gap-2 bg-lime-400 px-3 py-1 rounded text-lime-950 hover:bg-lime-500 text-sm"
                  >
                    <Save className="size-4" />
                    Salvar
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* DATA DE CRIAÇÃO NO MODAL */}
              <div className="text-sm text-slate-400">
                Criado em: {formatarDataHora(note.date)}
              </div>

              {/* STATUS */}
              <div>
                <label className="text-sm text-slate-300 mb-2 block">
                  Status
                </label>
                <select
                  value={currentStatus}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="w-full bg-slate-600 rounded px-3 py-2 text-slate-200 outline-none border border-slate-500"
                >
                  <option
                    value="Pendente"
                    disabled={isOptionDisabled("Pendente")}
                  >
                    🟡 Pendente
                  </option>
                  <option
                    value="Em Progresso"
                    disabled={isOptionDisabled("Em Progresso")}
                  >
                    🔵 Em Progresso
                  </option>
                  <option
                    value="Concluída"
                    disabled={isOptionDisabled("Concluída")}
                  >
                    🟢 Concluída
                  </option>
                </select>
                {currentStatus === "Concluída" && (
                  <p className="text-xs text-slate-400 mt-1">
                    Tarefa concluída
                  </p>
                )}
              </div>

              {/* PRIORIDADE */}
              <div>
                <label className="text-sm text-slate-300 mb-2 block">
                  Prioridade
                </label>
                {isEditing ? (
                  <select
                    value={editPrioridade}
                    onChange={(e) => setEditPrioridade(e.target.value)}
                    className="w-full bg-slate-600 rounded px-3 py-2 text-slate-200 outline-none border border-slate-500 focus:border-lime-400"
                  >
                    <option value="Baixa">Baixa</option>
                    <option value="Média">Média</option>
                    <option value="Alta">Alta</option>
                  </select>
                ) : (
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-1 rounded-full text-white ${getPrioridadeColor(
                        prioridade
                      )}`}
                    >
                      {getPrioridadeTexto(prioridade)}
                    </span>
                    <span className="text-slate-200">{prioridade}</span>
                  </div>
                )}
              </div>

              {/* TÍTULO */}
              <div>
                <label className="text-sm text-slate-300 mb-2 block">
                  Título
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editTitulo}
                    onChange={(e) => setEditTitulo(e.target.value)}
                    className="w-full bg-slate-600 rounded px-3 py-2 text-slate-200 outline-none border border-slate-500 focus:border-lime-400"
                    placeholder="Digite o título"
                  />
                ) : (
                  <p className="text-slate-200 font-medium">{titulo}</p>
                )}
              </div>

              {/* DESCRIÇÃO */}
              <div className="min-h-[150px]">
                <label className="text-sm text-slate-300 mb-2 block">
                  Descrição
                </label>
                {isEditing ? (
                  <textarea
                    value={editDescricao}
                    onChange={(e) => setEditDescricao(e.target.value)}
                    className="w-full h-32 bg-slate-600 rounded px-3 py-2 text-slate-200 outline-none border border-slate-500 focus:border-lime-400 resize-none"
                    placeholder="Digite a descrição (10-500 caracteres)"
                  />
                ) : (
                  <div className="h-32 overflow-y-auto">
                    <p className="text-slate-400 whitespace-pre-line">
                      {descricao || "Sem descrição"}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* BOTÃO EXCLUIR */}
            {!isEditing && (
              <div className="p-4 border-t border-slate-600 bg-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    onNoteDeleted(note.id);
                    setIsDialogOpen(false);
                  }}
                  className="w-full bg-slate-800 py-3 text-center text-sm text-slate-300 outline-none font-medium hover:bg-slate-700 rounded group"
                >
                  Deseja{" "}
                  <span className="text-red-400 group-hover:underline">
                    apagar esta tarefa
                  </span>
                  ?
                </button>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
