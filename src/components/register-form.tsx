import { useState } from "react";
import { toast } from "sonner";

interface RegisterFormProps {
  onRegisterSuccess: () => void;
  onSwitchToLogin: () => void;
  onBackToHome: () => void;
}

export function RegisterForm({
  onRegisterSuccess,
  onSwitchToLogin,
  onBackToHome,
}: RegisterFormProps) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleRegister(event: React.FormEvent) {
    event.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nome, email, senha }),
      });

      if (response.ok) {
        toast.success("Cadastro realizado com sucesso!");
        onRegisterSuccess();
      } else {
        const error = await response.json();
        toast.error(error.detail || "Erro no cadastro");
      }
    } catch (error) {
      toast.error("Erro de conexão com o servidor");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
      <div className="bg-slate-700 p-8 rounded-md w-full max-w-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-200">Cadastro</h2>
          <button
            onClick={onBackToHome}
            className="text-slate-400 hover:text-slate-200 text-sm"
          >
            ← Voltar
          </button>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-sm text-slate-300">Nome</label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full bg-slate-600 rounded px-3 py-2 text-slate-200 mt-1"
              required
            />
          </div>
          <div>
            <label className="text-sm text-slate-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-600 rounded px-3 py-2 text-slate-200 mt-1"
              required
            />
          </div>
          <div>
            <label className="text-sm text-slate-300">
              Senha (mínimo 8 caracteres)
            </label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full bg-slate-600 rounded px-3 py-2 text-slate-200 mt-1"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-lime-400 text-lime-950 py-2 rounded font-medium hover:bg-lime-500 disabled:opacity-50"
          >
            {isLoading ? "Cadastrando..." : "Cadastrar"}
          </button>
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="w-full text-slate-300 py-2 rounded font-medium hover:text-slate-100"
          >
            Já tem conta? Fazer login
          </button>
        </form>
      </div>
    </div>
  );
}
