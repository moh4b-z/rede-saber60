import Painel from "../componentes/Painel.jsx";

export default function AreaLogada({ sessao, onExplorar, onEncontros, onConta, onSair }) {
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
          <button type="button" className="concluir" onClick={onEncontros}>
            Encontros
          </button>
          <button type="button" className="botao-contorno" onClick={onExplorar}>
            Explorar a rede
          </button>
          <button type="button" className="botao-contorno" onClick={onConta}>
            Alterar dados
          </button>
          <button type="button" className="botao-contorno" onClick={onSair}>
            Sair da conta
          </button>
        </div>
      </section>
    </div>
  );
}
