export default function SobreNos({ onParticipar }) {
  return (
    <div className="sobre">
      <section className="sobre-hero">
        <div>
          <p className="sobre-olho">Sobre nós</p>
          <h1>
            Saberes que atravessam
            <br />
            gerações.
          </h1>
          <p>
            A Rede Saber aproxima pessoas idosas e crianças por meio de encontros em instituições. Um
            espaço para transmitir conhecimentos, ouvir histórias e construir vínculos que enriquecem
            a vida em comunidade.
          </p>
        </div>
        <aside className="essencia">
          <p>Nossa essência</p>
          <h2>
            Quem viveu
            <br />
            tem muito
            <br />
            a compartilhar.
          </h2>
          <p>
            Quem está descobrindo o mundo
            <br />
            tem muito a aprender e a ensinar.
          </p>
        </aside>
      </section>

      <section className="sobre-bloco">
        <h2>O encontro é o ponto de partida.</h2>
        <div className="sobre-par">
          <article className="cartao-texto cartao-azul">
            <h3>Nossa razão de existir</h3>
            <p>
              Valorizar a experiência das pessoas idosas e despertar nas crianças a curiosidade, o
              respeito e a vontade de aprender. Histórias de vida, tradições e habilidades se tornam
              pontes entre gerações.
            </p>
          </article>
          <article className="cartao-texto cartao-areia">
            <h3>O papel das instituições</h3>
            <p>
              Ser o lugar onde esse encontro acontece. As instituições acolhem idosos e crianças para
              rodas de conversa, contação de histórias e atividades de troca de saberes, com
              acompanhamento responsável.
            </p>
          </article>
        </div>
      </section>

      <section className="sobre-bloco">
        <p className="sobre-olho">LGPD • Lei nº 13.709/2018</p>
        <h2>Cuidar das conexões também é cuidar dos dados.</h2>
        <p className="sobre-intro">
          A Lei Geral de Proteção de Dados Pessoais orienta o uso responsável das informações.
          <br />
          Respeito, transparência e proteção devem acompanhar cada etapa da participação na rede.
        </p>
        <div className="sobre-grade">
          <article className="cartao-texto cartao-branco">
            <h3>01&nbsp;&nbsp;Finalidade e transparência</h3>
            <p>
              Os dados de cadastro servem para organizar a participação e os vínculos com as
              instituições. A finalidade, a base legal e as condições de uso devem ser informadas de
              forma clara antes da coleta.
            </p>
          </article>
          <article className="cartao-texto cartao-branco">
            <h3>02&nbsp;&nbsp;Proteção de crianças</h3>
            <p>
              O melhor interesse da criança deve orientar o tratamento de seus dados. O cadastro é
              acompanhado pelo responsável legal, com consentimento específico e destacado quando
              exigido pela LGPD.
            </p>
          </article>
          <article className="cartao-texto cartao-branco">
            <h3>03&nbsp;&nbsp;Acesso e segurança</h3>
            <p>
              Apenas os dados necessários devem ser utilizados. Informações pessoais e contatos exigem
              acesso restrito e medidas de proteção. A consulta pública da rede usa somente dados
              fictícios nesta demonstração.
            </p>
          </article>
          <article className="cartao-texto cartao-branco">
            <h3>04&nbsp;&nbsp;Seus direitos</h3>
            <p>
              Nos termos da LGPD, você pode solicitar confirmação do tratamento, acesso, correção e
              informações sobre compartilhamento. Também pode pedir exclusão, quando cabível, e
              revogar o consentimento.
            </p>
          </article>
        </div>
        <p className="sobre-nota">
          As solicitações sobre dados pessoais devem ser dirigidas ao responsável pelo tratamento.
          <br />
          Esta apresentação resume princípios da LGPD e não substitui uma Política de privacidade
          completa.
        </p>
      </section>

      <section className="convite">
        <div>
          <h2>Uma rede se constrói com a participação de todos.</h2>
          <p>Pessoas idosas, crianças e instituições: cada encontro abre espaço para um novo saber.</p>
        </div>
        <button type="button" onClick={onParticipar}>
          Quero fazer parte
        </button>
      </section>
    </div>
  );
}
