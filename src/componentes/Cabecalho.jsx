import { useLocation, useNavigate } from "react-router-dom";
import circuloRosa from "../assets/marca/circulo-rosa.svg";
import circuloAzul from "../assets/marca/circulo-azul.svg";
import { useSessao } from "../contexto/Sessao.jsx";

export default function Cabecalho() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { sessao, sair } = useSessao();
  const rede = pathname === "/rede" && !sessao;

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
        <button type="button" className="menu-link" onClick={() => navigate("/rede")}>
          Explorar a rede
        </button>
        <span className="menu-aviso">
          {sessao ? sessao.nome : rede ? "Quer fazer parte?" : "Já tem uma conta?"}
        </span>
        <button
          type="button"
          className={`botao-contorno botao-entrar${rede ? " botao-novo" : ""}`}
          onClick={() => {
            if (sessao) sair();
            else if (rede) navigate("/cadastro");
            else navigate("/entrar");
          }}
        >
          {sessao ? "Sair" : rede ? "Novo cadastro" : "Entrar"}
        </button>
      </nav>
    </header>
  );
}
