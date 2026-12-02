import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Painel from "../componentes/Painel.jsx";
import { useSessao } from "../contexto/Sessao.jsx";
import { carregarConexoes, conectarInstituicao } from "../services/vinculos.js";

function rotuloPessoa(pessoa, idCrianca) {
  const papel = String(pessoa.id_tipo_usuario) === String(idCrianca) ? "Criança" : "Pessoa idosa";
  return `${papel} · ${pessoa.nome}`;
}

export default function ConectarInstituicao() {
  const navigate = useNavigate();
  const { sessao } = useSessao();
  const [modo, setModo] = useState("");
  const [pessoas, setPessoas] = useState([]);
  const [instituicoes, setInstituicoes] = useState([]);
  const [vinculos, setVinculos] = useState([]);
  const [idCrianca, setIdCrianca] = useState("");
  const [idPessoa, setIdPessoa] = useState("");
  const [idInstituicao, setIdInstituicao] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    let ativo = true;
    carregarConexoes(sessao)
      .then((resultado) => {
        if (!ativo) return;
        setModo(resultado.modo);
        setPessoas(resultado.pessoas);
        setInstituicoes(resultado.instituicoes);
        setVinculos(resultado.vinculos);
        setIdCrianca(resultado.idCrianca);
        if (resultado.modo === "proprio" && resultado.pessoas[0]) {
          setIdPessoa(String(resultado.pessoas[0].id_usuario));
        }
      })
      .catch((falha) => {
        if (ativo) setErro(falha.message || "Não foi possível carregar as instituições.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [sessao]);

  const nomes = new Map(pessoas.map((item) => [String(item.id_usuario), item.nome]));
  const locais = new Map(instituicoes.map((item) => [String(item.id_instituicao), item.nome]));
  const ids = new Set(pessoas.map((item) => String(item.id_usuario)));
  const ligados = vinculos.filter((item) => ids.has(String(item.id_usuario)));

  async function conectar(evento) {
    evento.preventDefault();
    setErro("");
    setAviso("");
    if (!idPessoa || !idInstituicao) {
      setErro("Escolha a pessoa e a instituição.");
      return;
    }
    const repetido = ligados.some(
      (item) =>
        String(item.id_usuario) === String(idPessoa) &&
        String(item.id_instituicao) === String(idInstituicao),
    );
    if (repetido) {
      setErro("Essa conexão já está registrada.");
      return;
    }
    setEnviando(true);
    try {
      const resposta = await conectarInstituicao(idPessoa, idInstituicao);
      setVinculos((atual) => [...atual, resposta.usuario_instituicao]);
      setAviso("Conexão registrada.");
      if (modo !== "proprio") setIdPessoa("");
      setIdInstituicao("");
    } catch (falha) {
      setErro(falha.message || "Não foi possível conectar à instituição.");
    } finally {
      setEnviando(false);
    }
  }

  const titulo = modo === "proprio" ? "Conectar-se a uma instituição" : "Conectar a uma instituição";
  const texto =
    modo === "proprio"
      ? "Você não tem responsável. Escolha a instituição que você frequenta."
      : modo === "responsavel"
        ? "Escolha a criança ou a pessoa idosa e a instituição que ela frequenta."
        : carregando
          ? "Carregando..."
          : "";

  return (
    <div className="grade">
      <Painel
        chamada={
          <aside className="chamada chamada-azul">
            <h2>A instituição é o lugar do encontro.</h2>
            <p>O vínculo mostra onde a criança e a pessoa idosa podem se encontrar.</p>
          </aside>
        }
      />
      <section className="cartao cartao-form">
        <button type="button" className="voltar" onClick={() => navigate("/conta")}>
          ← Voltar
        </button>
        <h2>{titulo}</h2>
        {texto && <p className="subtitulo">{texto}</p>}

        {modo === "instituicao" && !carregando && (
          <p className="subtitulo">As pessoas é que se conectam à sua instituição.</p>
        )}

        {modo === "com-responsavel" && !carregando && (
          <p className="subtitulo">O responsável faz a conexão com a instituição.</p>
        )}

        {modo === "responsavel" && !carregando && pessoas.length === 0 && (
          <p className="subtitulo">Nenhuma criança ou pessoa idosa está vinculada a esta conta.</p>
        )}

        {(modo === "proprio" || (modo === "responsavel" && pessoas.length > 0)) && !carregando && (
          <form className="bloco" onSubmit={conectar}>
            <h3 className="faixa faixa-azul">Nova conexão</h3>
            <div className="campos">
              {modo === "responsavel" && (
                <label className="campo">
                  Pessoa
                  <select value={idPessoa} onChange={(evento) => setIdPessoa(evento.target.value)} required>
                    <option value="">Selecione a criança ou a pessoa idosa</option>
                    {pessoas.map((item) => (
                      <option key={item.id_usuario} value={item.id_usuario}>
                        {rotuloPessoa(item, idCrianca)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="campo">
                Instituição
                <select value={idInstituicao} onChange={(evento) => setIdInstituicao(evento.target.value)} required>
                  <option value="">Selecione a instituição</option>
                  {instituicoes.map((item) => (
                    <option key={item.id_instituicao} value={item.id_instituicao}>
                      {item.nome}
                    </option>
                  ))}
                </select>
              </label>
              {instituicoes.length === 0 && (
                <p className="aviso-numero">Nenhuma instituição cadastrada ainda.</p>
              )}
              <button type="submit" className="concluir" disabled={enviando}>
                {enviando ? "Gravando..." : "Conectar"}
              </button>
            </div>
          </form>
        )}

        {!carregando && modo !== "instituicao" && (
          <div className="bloco">
            <h3 className="faixa faixa-azul">Conexões</h3>
            {ligados.length === 0 ? (
              <p className="subtitulo">Nenhuma conexão com instituição.</p>
            ) : (
              <div className="conexoes">
                {ligados.map((item) => (
                  <article key={item.id_usuario_instituicao} className="conexao-item">
                    <div>
                      <h4>{nomes.get(String(item.id_usuario)) || "Pessoa"}</h4>
                      <p>{locais.get(String(item.id_instituicao)) || "Instituição"}</p>
                    </div>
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
        {aviso && (
          <p className="nota-final" role="status">
            {aviso}
          </p>
        )}
      </section>
    </div>
  );
}
