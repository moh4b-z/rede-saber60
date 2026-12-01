import { useState } from "react";
import Painel from "../componentes/Painel.jsx";
import { entrar } from "../services/api.js";

export default function Login({ onEntrar, onCadastrar }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  async function enviar(evento) {
    evento.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      const conta = await entrar({ email, senha });
      onEntrar(conta);
    } catch (falha) {
      setErro(falha.message || "Não foi possível entrar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grade">
      <Painel />
      <form className="cartao cartao-form" onSubmit={enviar}>
        <p className="sobretitulo">Acesso</p>
        <h2>Entre na sua conta</h2>
        <p className="subtitulo">Use o e-mail e a senha do cadastro.</p>
        <div className="campos bloco">
          <label className="campo">
            E-mail
            <input
              type="email"
              name="email"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              placeholder="seunome@exemplo.com"
              autoComplete="email"
              required
            />
          </label>
          <label className="campo">
            Senha
            <input
              type="password"
              name="senha"
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              placeholder="Sua senha"
              autoComplete="current-password"
              required
            />
          </label>
        </div>
        <div className="finalizacao">
          <button type="submit" className="concluir" disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar"}
          </button>
          {erro && (
            <p className="nota-final nota-erro" role="alert">
              {erro}
            </p>
          )}
          <button type="button" className="ja-conta" onClick={onCadastrar}>
            Ainda não tem conta? Faça o cadastro
          </button>
        </div>
      </form>
    </div>
  );
}
