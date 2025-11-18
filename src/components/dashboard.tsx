interface DashboardData {
  total_tarefas: number;
  pendentes: number;
  em_progresso: number;
  concluidas: number;
  usuario: string;
}

interface DashboardProps {
  data: DashboardData | null;
}

export function Dashboard({ data }: DashboardProps) {
  if (!data) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-slate-700 p-4 rounded-md animate-pulse">
            <div className="h-4 bg-slate-600 rounded mb-2"></div>
            <div className="h-6 bg-slate-600 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-slate-200 mb-4">
        Olá, {data.usuario}!
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-700 p-4 rounded-md">
          <h3 className="text-sm font-medium text-slate-300">Total</h3>
          <p className="text-2xl font-bold text-white">{data.total_tarefas}</p>
        </div>

        <div className="bg-slate-700 p-4 rounded-md">
          <h3 className="text-sm font-medium text-slate-300">Pendentes</h3>
          <p className="text-2xl font-bold text-yellow-400">{data.pendentes}</p>
        </div>

        <div className="bg-slate-700 p-4 rounded-md">
          <h3 className="text-sm font-medium text-slate-300">Em Progresso</h3>
          <p className="text-2xl font-bold text-blue-400">
            {data.em_progresso}
          </p>
        </div>

        <div className="bg-slate-700 p-4 rounded-md">
          <h3 className="text-sm font-medium text-slate-300">Concluídas</h3>
          <p className="text-2xl font-bold text-green-400">{data.concluidas}</p>
        </div>
      </div>
    </div>
  );
}
