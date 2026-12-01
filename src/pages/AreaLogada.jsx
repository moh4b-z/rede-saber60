import Painel from "../componentes/Painel.jsx";

export default function AreaLogada({ sessao, onExplorar }) {
  const papel = sessao.perfil === "instituicao" ? "instituição" : "pessoa";

  return (
    <div className="grade">
      <Painel />
      <section className="cartao cartao-form">
        <p className="sobretitulo">Conta conectada</p>
        <h2>Olá, {sessao.nome}.</h2>
        <p className="subtitulo">
          Você entrou como {papel}, com o e-mail {sessao.email}.
        </p>
        <div className="finalizacao">
          <button type="button" className="concluir" onClick={onExplorar}>
            Explorar a rede
          </button>
        </div>
      </section>
    </div>
  );
}
