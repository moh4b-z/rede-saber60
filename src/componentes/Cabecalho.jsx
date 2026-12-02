import { useNavigate } from "react-router-dom";
import circuloRosa from "../assets/marca/circulo-rosa.svg";
import circuloAzul from "../assets/marca/circulo-azul.svg";
import { useSessao } from "../contexto/Sessao.jsx";

export default function Cabecalho() {
  const navigate = useNavigate();
  const { sessao, sair } = useSessao();

  return (
    <header className="cabecalho">
      <button type="button" className="marca" onClick={() => navigate("/")}>
        <span className="marca-circulos">
          <img src={circuloRosa} width={32} height={32} alt="" />
          <img src={circuloAzul} width={32} height={32} alt="" />
        </span>
        <span className="marca-nome">rede saber</span>
      </button>
      <nav className="menu" aria-label="Principal">
        <button type="button" className="botao-contorno" onClick={() => navigate("/sobre")}>
          Sobre nós
        </button>
        <span className="menu-aviso">
          {sessao ? sessao.nome : "Já tem uma conta?"}
        </span>
        <button
          type="button"
          className="botao-contorno botao-entrar"
          onClick={() => (sessao ? sair() : navigate("/entrar"))}
        >
          {sessao ? "Sair" : "Entrar"}
        </button>
      </nav>
    </header>
  );
}
