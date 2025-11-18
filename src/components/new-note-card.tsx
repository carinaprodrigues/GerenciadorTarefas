import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

interface NewNoteCardProps {
  onNoteCreated: (
    titulo: string,
    descricao: string,
    status: string,
    prioridade: string
  ) => void;
  disabled?: boolean;
}

export function NewNoteCard({
  onNoteCreated,
  disabled = false,
}: NewNoteCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [status, setStatus] = useState("Pendente");
  const [prioridade, setPrioridade] = useState("Média");

  function handleSaveNote(event: FormEvent) {
    event.preventDefault();

    if (titulo.trim() === "") {
      toast.error("Digite um título para a tarefa");
      return;
    }

    if (titulo.length < 3 || titulo.length > 100) {
      toast.error("O título deve ter entre 3 e 100 caracteres");
      return;
    }

    if (descricao.trim() === "") {
      toast.error("Digite uma descrição para a tarefa");
      return;
    }

    if (descricao.length < 10 || descricao.length > 500) {
      toast.error("A descrição deve ter entre 10 e 500 caracteres");
      return;
    }

    onNoteCreated(titulo, descricao, status, prioridade);
    setTitulo("");
    setDescricao("");
    setStatus("Pendente");
    setPrioridade("Média");
    setIsDialogOpen(false);
    toast.success("Tarefa criada com sucesso!");
  }

  function handleDialogClose() {
    setIsDialogOpen(false);
    setTitulo("");
    setDescricao("");
    setStatus("Pendente");
    setPrioridade("Média");
  }

  return (
    <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Dialog.Trigger asChild>
        <button
          className={`rounded-md flex flex-col gap-3 text-left bg-slate-700 p-5 hover:ring-2 hover:ring-slate-600 focus-visible:ring-2 focus-visible:ring-lime-400 outline-none ${
            disabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={disabled}
          onClick={() => setIsDialogOpen(true)}
        >
          <span className="text-sm font-medium text-slate-200">
            {disabled
              ? "Faça login para adicionar tarefas"
              : "Adicionar tarefa"}
          </span>
          <p className="text-sm leading-6 text-slate-400">
            {disabled
              ? "Entre na sua conta para gerenciar suas tarefas"
              : "Clique para criar uma nova tarefa"}
          </p>
        </button>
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
            <div className="p-5 border-b border-slate-600">
              <span className="text-sm font-medium text-slate-300">
                Nova Tarefa
              </span>
            </div>

            <form onSubmit={handleSaveNote} className="flex flex-col h-full">
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {/* CAMPO TÍTULO */}
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">
                    Título *
                  </label>
                  <input
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    className="w-full bg-slate-600 rounded px-3 py-2 text-slate-200 outline-none border border-slate-500 focus:border-lime-400"
                    placeholder="Digite o título da tarefa (3-100 caracteres)"
                    required
                    autoFocus
                  />
                </div>

                {/* CAMPO PRIORIDADE */}
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">
                    Prioridade
                  </label>
                  <select
                    value={prioridade}
                    onChange={(e) => setPrioridade(e.target.value)}
                    className="w-full bg-slate-600 rounded px-3 py-2 text-slate-200 outline-none border border-slate-500 focus:border-lime-400"
                  >
                    <option value="Baixa">Baixa</option>
                    <option value="Média">Média</option>
                    <option value="Alta">Alta</option>
                  </select>
                </div>

                {/* CAMPO DESCRIÇÃO */}
                <div className="flex flex-col min-h-[200px]">
                  <label className="text-sm text-slate-300 mb-2 block">
                    Descrição *
                  </label>
                  <textarea
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    className="flex-1 w-full bg-slate-600 rounded px-3 py-2 text-slate-200 outline-none border border-slate-500 focus:border-lime-400 resize-none"
                    placeholder="Digite a descrição da tarefa (10-500 caracteres)..."
                    required
                  />
                </div>
              </div>

              {/* BOTÕES */}
              <div className="flex gap-2 p-4 border-t border-slate-600 bg-slate-700">
                <button
                  type="button"
                  onClick={handleDialogClose}
                  className="flex-1 bg-slate-600 py-3 text-center text-sm text-slate-200 outline-none font-medium hover:bg-slate-500 rounded"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-lime-400 py-3 text-center text-sm text-lime-950 outline-none font-medium hover:bg-lime-500 rounded"
                >
                  Salvar tarefa
                </button>
              </div>
            </form>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
