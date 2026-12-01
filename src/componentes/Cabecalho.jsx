import circuloRosa from "../assets/marca/circulo-rosa.svg";
import circuloAzul from "../assets/marca/circulo-azul.svg";

export default function Cabecalho({ variante = "conta", sessao, onSobre, onExplorar, onAcao }) {
  const rede = variante === "rede" && !sessao;

  return (
    <header className="cabecalho">
      <div className="marca">
        <span className="marca-circulos">
          <img src={circuloRosa} width={32} height={32} alt="" />
          <img src={circuloAzul} width={32} height={32} alt="" />
        </span>
        <span className="marca-nome">rede saber</span>
      </div>
      <nav className="menu" aria-label="Principal">
        <button type="button" className="botao-contorno" onClick={onSobre}>
          Sobre nós
        </button>
        <button type="button" className="menu-link" onClick={onExplorar}>
          Explorar a rede
        </button>
        <span className="menu-aviso">
          {sessao ? sessao.nome : rede ? "Quer fazer parte?" : "Já tem uma conta?"}
        </span>
        <button
          type="button"
          className={`botao-contorno botao-entrar${rede ? " botao-novo" : ""}`}
          onClick={onAcao}
        >
          {sessao ? "Sair" : rede ? "Novo cadastro" : "Entrar"}
        </button>
      </nav>
    </header>
  );
}
