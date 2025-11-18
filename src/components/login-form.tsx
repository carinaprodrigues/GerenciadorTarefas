import { useState } from "react";
import { toast } from "sonner";

interface LoginFormProps {
  onLoginSuccess: (token: string) => void;
  onBackToHome: () => void;
}

export function LoginForm({ onLoginSuccess, onBackToHome }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, senha }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("authToken", data.access_token);
        onLoginSuccess(data.access_token);
        toast.success("Login realizado com sucesso!");
      } else {
        const error = await response.json();
        toast.error(error.detail || "Erro no login");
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
          <h2 className="text-2xl font-bold text-slate-200">Login</h2>
          <button
            onClick={onBackToHome}
            className="text-slate-400 hover:text-slate-200 text-sm"
          >
            ← Voltar
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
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
            <label className="text-sm text-slate-300">Senha</label>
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
            {isLoading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
