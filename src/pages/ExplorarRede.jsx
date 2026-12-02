import { useEffect, useState } from "react";
import MapaBrasil from "../componentes/MapaBrasil.jsx";
import { REDE } from "../dados/rede.js";
import { carregarRede } from "../services/rede.js";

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

function Coluna({ titulo, total, classe, itens, mensagemVazia }) {
  return (
    <section className="lista">
      <header className={`lista-topo ${classe}`}>
        <h3>{titulo}</h3>
        <span>{String(total).padStart(2, "0")}</span>
      </header>
      <div className="lista-corpo">
        {itens.length > 0 ? (
          itens.map((item) => <Registro key={item.id} item={item} />)
        ) : (
          <p>{mensagemVazia}</p>
        )}
      </div>
    </section>
  );
}

export default function ExplorarRede() {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;
    carregarRede()
      .then((resultado) => {
        if (ativo) setDados(resultado);
      })
      .catch((falha) => {
        if (ativo) setErro(falha.message || "Não foi possível carregar os dados da rede.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const estados =
    dados ||
    REDE.map((estado) => ({ ...estado, instituicoes: [], idosos: [], criancas: [] }));
  const totalInstituicoes = estados.reduce((total, estado) => total + estado.instituicoes.length, 0);
  const totalIdosos = new Set(estados.flatMap((estado) => estado.idosos.map((pessoa) => pessoa.id))).size;
  const totalCriancas = new Set(
    estados.flatMap((estado) => estado.criancas.map((pessoa) => pessoa.id)),
  ).size;
  const vazio = carregando ? "Carregando..." : erro ? "Dados indisponíveis." : "Nenhum cadastro.";

  return (
    <div className="rede">
      <p className="rede-olho">Explore a rede</p>
      <h1>Conexões em {REDE.length} estados do Brasil</h1>
      <p className="rede-intro">
        Encontre instituições onde pessoas idosas e crianças se reúnem para compartilhar histórias,
        experiências e saberes.
      </p>
      <p className="rede-aviso">
        Valores atualizados a partir dos cadastros da rede. As pessoas são exibidas anonimamente;
        dados pessoais e de contato não são exibidos.
      </p>
      {erro && (
        <p className="nota-final nota-erro" role="alert">
          {erro}
        </p>
      )}

      <div className="rede-topo">
        <div className="rede-resumos">
          <article className="resumo resumo-claro">
            <strong>{dados ? totalInstituicoes : "—"}</strong>
            <div>
              <h2>Espaços de encontro</h2>
              <p>{dados ? "Instituições cadastradas" : vazio}</p>
            </div>
          </article>
          <article className="resumo resumo-azul">
            <strong>{dados ? totalIdosos : "—"}</strong>
            <div>
              <h2>Pessoas idosas</h2>
              <p>{dados ? "Com vínculo a uma instituição" : vazio}</p>
            </div>
          </article>
          <article className="resumo resumo-rosa">
            <strong>{dados ? totalCriancas : "—"}</strong>
            <div>
              <h2>Crianças</h2>
              <p>{dados ? "Com vínculo a uma instituição" : vazio}</p>
            </div>
          </article>
        </div>
        <MapaBrasil />
      </div>

      <p id="estados" className="rede-escolha">
        Escolha um estado para conhecer os espaços e participantes
      </p>
      <div className="atalhos">
        {estados.map((estado) => (
          <button key={estado.id} type="button" onClick={() => irPara(`estado-${estado.id}`)}>
            <span>{estado.nome}</span>
            <span aria-hidden="true">↓</span>
          </button>
        ))}
      </div>

      {estados.map((estado) => (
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
              total={dados ? estado.instituicoes.length : "—"}
              classe="lista-areia"
              itens={estado.instituicoes}
              mensagemVazia={vazio}
            />
            <Coluna
              titulo="Pessoas idosas"
              total={dados ? estado.idosos.length : "—"}
              classe="lista-azul"
              itens={estado.idosos}
              mensagemVazia={vazio}
            />
            <Coluna
              titulo="Crianças"
              total={dados ? estado.criancas.length : "—"}
              classe="lista-rosa"
              itens={estado.criancas}
              mensagemVazia={vazio}
            />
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
