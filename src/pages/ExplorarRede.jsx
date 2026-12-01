import MapaBrasil from "../componentes/MapaBrasil.jsx";
import { REDE } from "../dados/rede.js";

function irPara(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Registro({ item }) {
  return (
    <article className="registro">
      <h4>{item.nome}</h4>
      <p>{item.lugar}</p>
      <p>{item.detalhe}</p>
    </article>
  );
}

function Coluna({ titulo, total, classe, itens }) {
  return (
    <section className="lista">
      <header className={`lista-topo ${classe}`}>
        <h3>{titulo}</h3>
        <span>{total}</span>
      </header>
      <div className="lista-corpo">
        {itens.map((item) => (
          <Registro key={item.nome} item={item} />
        ))}
      </div>
    </section>
  );
}

export default function ExplorarRede() {
  return (
    <div className="rede">
      <p className="rede-olho">Explore a rede</p>
      <h1>Conexões em 6 estados do Brasil</h1>
      <p className="rede-intro">
        Encontre instituições onde pessoas idosas e crianças se reúnem para compartilhar histórias,
        experiências e saberes.
      </p>
      <p className="rede-aviso">
        Demonstração • Instituições, números e identificadores abaixo são fictícios. Dados pessoais
        não são exibidos.
      </p>

      <div className="rede-topo">
        <div className="rede-resumos">
          <article className="resumo resumo-claro">
            <strong>12</strong>
            <div>
              <h2>Espaços de encontro</h2>
              <p>2 em cada estado</p>
            </div>
          </article>
          <article className="resumo resumo-azul">
            <strong>12</strong>
            <div>
              <h2>Pessoas idosas</h2>
              <p>2 em cada estado</p>
            </div>
          </article>
          <article className="resumo resumo-rosa">
            <strong>12</strong>
            <div>
              <h2>Crianças</h2>
              <p>2 em cada estado</p>
            </div>
          </article>
        </div>
        <MapaBrasil />
      </div>

      <p id="estados" className="rede-escolha">
        Escolha um estado para conhecer os espaços e participantes
      </p>
      <div className="atalhos">
        {REDE.map((estado) => (
          <button key={estado.id} type="button" onClick={() => irPara(`estado-${estado.id}`)}>
            <span>{estado.nome}</span>
            <span aria-hidden="true">↓</span>
          </button>
        ))}
      </div>

      {REDE.map((estado) => (
        <section key={estado.id} id={`estado-${estado.id}`} className="estado">
          <div className="estado-topo">
            <h2>{estado.nome}</h2>
            <button type="button" onClick={() => irPara("estados")}>
              ↑ Escolher outro estado
            </button>
          </div>
          <div className="colunas">
            <Coluna
              titulo="Instituições"
              total="02"
              classe="lista-areia"
              itens={estado.instituicoes}
            />
            <Coluna
              titulo="Pessoas idosas"
              total="02"
              classe="lista-azul"
              itens={estado.idosos}
            />
            <Coluna titulo="Crianças" total="02" classe="lista-rosa" itens={estado.criancas} />
          </div>
        </section>
      ))}

      <aside className="rede-privacidade">
        <p>Cuidado também é proteger os dados.</p>
        <p>
          A consulta usa identificadores. Nomes completos, contatos e informações de responsáveis
          devem ficar em uma área com acesso autorizado.
        </p>
      </aside>
    </div>
  );
}
