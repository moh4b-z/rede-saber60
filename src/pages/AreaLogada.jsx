import { useNavigate } from "react-router-dom";
import Painel from "../componentes/Painel.jsx";
import { useSessao } from "../contexto/Sessao.jsx";

export default function AreaLogada() {
  const navigate = useNavigate();
  const { sessao, sair } = useSessao();
  const instituicao = sessao.perfil === "instituicao";

  return (
    <div className="grade">
      <Painel />
      <section className="cartao cartao-form">
        <p className="sobretitulo">Conta conectada</p>
        <h2>Olá, {sessao.nome}.</h2>
        <p className="subtitulo">
          Você entrou como {instituicao ? "instituição" : "pessoa"}, com o e-mail {sessao.email}.
        </p>
        <div className="finalizacao">
          {!instituicao && (
            <button type="button" className="concluir" onClick={() => navigate("/conta/instituicao")}>
              Conectar à instituição
            </button>
          )}
          <button type="button" className="botao-contorno" onClick={() => navigate("/conta/encontros")}>
            Encontros
          </button>
          <button type="button" className="botao-contorno" onClick={() => navigate("/rede")}>
            Explorar a rede
          </button>
          <button type="button" className="botao-contorno" onClick={() => navigate("/conta/dados")}>
            Alterar dados
          </button>
          <button type="button" className="botao-contorno" onClick={sair}>
            Sair da conta
          </button>
        </div>
      </section>
    </div>
  );
}
