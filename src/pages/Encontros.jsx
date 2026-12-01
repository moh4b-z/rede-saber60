import { useEffect, useState } from "react";
import Painel from "../componentes/Painel.jsx";
import {
  agendarEncontro,
  cancelarEncontro,
  carregarEncontros,
  idososParaCrianca,
} from "../services/encontros_conta.js";
import { dataCompleta, hojeIso } from "../utils/campos.js";

function dataLegivel(valor) {
  const [ano, mes, dia] = String(valor || "").split("-");
  if (!ano || !mes || !dia) return valor || "Data não informada";
  return `${dia}/${mes}/${ano}`;
}

function rotuloStatus(status) {
  if (status === "cancelado") return "Cancelado";
  if (status === "agendado") return "Agendado";
  return status || "Agendado";
}

export default function Encontros({ sessao, onVoltar }) {
  const [papel, setPapel] = useState("");
  const [criancas, setCriancas] = useState([]);
  const [encontros, setEncontros] = useState([]);
  const [nomes, setNomes] = useState(() => new Map());
  const [locais, setLocais] = useState(() => new Map());
  const [idCrianca, setIdCrianca] = useState("");
  const [idosos, setIdosos] = useState([]);
  const [par, setPar] = useState("");
  const [data, setData] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;
    carregarEncontros(sessao)
      .then((resultado) => {
        if (!ativo) return;
        setPapel(resultado.papel);
        setCriancas(resultado.criancas);
        setEncontros(resultado.encontros);
        setNomes(resultado.nomes);
        setLocais(resultado.locais);
      })
      .catch((falha) => {
        if (ativo) setErro(falha.message || "Não foi possível carregar os encontros.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [sessao]);

  useEffect(() => {
    if (!idCrianca) {
      setIdosos([]);
      setPar("");
      return;
    }
    let ativo = true;
    idososParaCrianca(idCrianca)
      .then((lista) => {
        if (!ativo) return;
        setIdosos(lista);
        setPar("");
      })
      .catch((falha) => {
        if (ativo) setErro(falha.message || "Não foi possível buscar as pessoas idosas.");
      });
    return () => {
      ativo = false;
    };
  }, [idCrianca]);

  const opcoes = idosos.flatMap((idoso) =>
    (idoso.instituicoes || []).map((idInstituicao) => ({
      chave: `${idoso.id_usuario}-${idInstituicao}`,
      idIdoso: idoso.id_usuario,
      idInstituicao,
      rotulo: `${idoso.nome} · ${locais.get(String(idInstituicao)) || "Instituição"}`,
    })),
  );

  async function agendar(evento) {
    evento.preventDefault();
    setErro("");
    const escolhido = opcoes.find((item) => item.chave === par);
    if (!idCrianca || !escolhido) {
      setErro("Escolha a criança e a pessoa idosa.");
      return;
    }
    if (!dataCompleta(data) || data < hojeIso()) {
      setErro("Escolha a data do encontro, de hoje em diante.");
      return;
    }
    const repetido = encontros.some(
      (item) =>
        item.status !== "cancelado" &&
        String(item.id_crianca) === String(idCrianca) &&
        String(item.id_idoso) === String(escolhido.idIdoso) &&
        item.data_encontro === data,
    );
    if (repetido) {
      setErro("Já existe um encontro marcado para essa data.");
      return;
    }
    setEnviando(true);
    try {
      const encontro = await agendarEncontro({
        idCrianca,
        idIdoso: escolhido.idIdoso,
        idInstituicao: escolhido.idInstituicao,
        data,
        idCuidador: sessao.id,
      });
      setEncontros((atual) =>
        [...atual, encontro].sort((a, b) => String(a.data_encontro).localeCompare(String(b.data_encontro))),
      );
      setData("");
      setPar("");
    } catch (falha) {
      setErro(falha.message || "Não foi possível agendar o encontro.");
    } finally {
      setEnviando(false);
    }
  }

  async function cancelar(encontro) {
    setErro("");
    setEnviando(true);
    try {
      await cancelarEncontro(encontro);
      setEncontros((atual) =>
        atual.map((item) =>
          String(item.id_encontro) === String(encontro.id_encontro) ? { ...item, status: "cancelado" } : item,
        ),
      );
    } catch (falha) {
      setErro(falha.message || "Não foi possível cancelar o encontro.");
    } finally {
      setEnviando(false);
    }
  }

  const titulo =
    papel === "cuidador"
      ? "Cadastrar encontro"
      : papel === "instituicao"
        ? "Encontros na instituição"
        : "Seus encontros";

  const texto =
    papel === "cuidador"
      ? "Escolha a criança, a pessoa idosa da mesma instituição e o dia do encontro."
      : papel === "instituicao"
        ? "Estes são os encontros marcados no seu espaço."
        : "Estes são os encontros ligados à sua conta.";

  return (
    <div className="grade">
      <Painel
        chamada={
          <aside className={`chamada ${papel === "instituicao" ? "chamada-areia" : "chamada-rosa"}`}>
            <h2>O encontro é o ponto de partida.</h2>
            <p>O responsável marca o dia em que a criança e a pessoa idosa se encontram.</p>
          </aside>
        }
      />
      <section className="cartao cartao-form">
        <button type="button" className="voltar" onClick={onVoltar}>
          ← Voltar
        </button>
        <h2>{titulo}</h2>
        <p className="subtitulo">{texto}</p>

        {carregando && <p className="subtitulo">Carregando...</p>}

        {papel === "cuidador" && !carregando && criancas.length === 0 && (
          <p className="subtitulo">Nenhuma criança está vinculada a esta conta.</p>
        )}

        {papel === "cuidador" && criancas.length > 0 && (
          <form className="bloco" onSubmit={agendar}>
            <h3 className="faixa faixa-rosa">Novo encontro</h3>
            <div className="campos">
              <label className="campo">
                Criança
                <select
                  value={idCrianca}
                  onChange={(evento) => setIdCrianca(evento.target.value)}
                  required
                >
                  <option value="">Selecione a criança</option>
                  {criancas.map((item) => (
                    <option key={item.id_usuario} value={item.id_usuario}>
                      {item.nome}
                    </option>
                  ))}
                </select>
              </label>
              <label className="campo">
                Pessoa idosa
                <select value={par} onChange={(evento) => setPar(evento.target.value)} required>
                  <option value="">Selecione a pessoa idosa</option>
                  {opcoes.map((item) => (
                    <option key={item.chave} value={item.chave}>
                      {item.rotulo}
                    </option>
                  ))}
                </select>
              </label>
              {idCrianca && opcoes.length === 0 && (
                <p className="aviso-numero">Nenhuma pessoa idosa frequenta a mesma instituição desta criança.</p>
              )}
              <label className="campo">
                Data do encontro
                <input type="date" value={data} min={hojeIso()} onChange={(evento) => setData(evento.target.value)} required />
              </label>
              <button type="submit" className="concluir" disabled={enviando}>
                {enviando ? "Gravando..." : "Agendar encontro"}
              </button>
            </div>
          </form>
        )}

        {!carregando && (
          <div className="bloco">
            <h3 className="faixa faixa-azul">Encontros</h3>
            {encontros.length === 0 ? (
              <p className="subtitulo">Nenhum encontro marcado.</p>
            ) : (
              <div className="conexoes">
                {encontros.map((item) => (
                  <article key={item.id_encontro} className="conexao-item">
                    <div>
                      <h4>
                        {nomes.get(String(item.id_crianca)) || "Criança"} e{" "}
                        {nomes.get(String(item.id_idoso)) || "Pessoa idosa"}
                      </h4>
                      <p>
                        {dataLegivel(item.data_encontro)} · {locais.get(String(item.id_instituicao)) || "Instituição"} ·{" "}
                        {rotuloStatus(item.status)}
                      </p>
                    </div>
                    {papel === "cuidador" && item.status !== "cancelado" && (
                      <button type="button" onClick={() => cancelar(item)} disabled={enviando}>
                        Cancelar
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {erro && (
          <p className="nota-final nota-erro" role="alert">
            {erro}
          </p>
        )}
      </section>
    </div>
  );
}
