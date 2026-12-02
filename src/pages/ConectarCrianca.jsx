import { useEffect, useRef, useState } from "react";
import Painel from "../componentes/Painel.jsx";
import { ESTADOS, VINCULOS_IDOSO } from "../dados/opcoes.js";
import {
  cadastrarCrianca,
  conectarCriancaIdoso,
  listarCriancas,
  listarIdososDisponiveis,
} from "../services/api.js";
import { listarEncontros } from "../services/encontro.js";
import { listarInstituicoes } from "../services/instituicao.js";
import { aplicarEndereco, enderecoDoCep, limparEndereco, mesmoCep } from "../services/via_cep.js";
import { cepCompleto, cpfCompleto, idadeEmAnos, intervaloNascimento, telefoneCompleto, valorDoCampo } from "../utils/campos.js";

const inicial = {
  nome: "",
  email: "",
  telefone: "",
  cpf: "",
  vinculo: "",
  senha: "",
  nomeCrianca: "",
  cpfCrianca: "",
  nascimento: "",
  cep: "",
  bairro: "",
  rua: "",
  cidade: "",
  estado: "",
  instituicao: "",
  termos: false,
};

export default function ConectarCrianca({ onVoltar, onConcluir }) {
  const nascimentoCrianca = intervaloNascimento(7, 12);
  const [dados, setDados] = useState(inicial);
  const [criancas, setCriancas] = useState([]);
  const [instituicoes, setInstituicoes] = useState([]);
  const [idCrianca, setIdCrianca] = useState("");
  const [idosos, setIdosos] = useState([]);
  const [conectados, setConectados] = useState([]);
  const [mostrarCadastro, setMostrarCadastro] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [avisoRua, setAvisoRua] = useState("");
  const [avisoCep, setAvisoCep] = useState("");
  const [avisoEstado, setAvisoEstado] = useState("");
  const ultimoCep = useRef("");

  useEffect(() => {
    listarInstituicoes()
      .then((resposta) => setInstituicoes(resposta.instituicoes || []))
      .catch(() => setInstituicoes([]));
    listarCriancas()
      .then((lista) => {
        setCriancas(lista);
        setMostrarCadastro(lista.length === 0);
      })
      .catch((falha) => setErro(falha.message));
  }, []);

  useEffect(() => {
    if (!idCrianca) {
      setIdosos([]);
      setCarregando(false);
      return;
    }
    setCarregando(true);
    setErro("");
    listarIdososDisponiveis(idCrianca)
      .then(async (lista) => {
        setIdosos(lista);
        try {
          const resposta = await listarEncontros();
          const ligados = (resposta.encontros || [])
            .filter((item) => String(item.id_crianca) === String(idCrianca))
            .map((item) => String(item.id_idoso));
          setConectados(ligados);
        } catch (falha) {
          if (falha.status !== 404) setErro(falha.message);
          setConectados([]);
        }
      })
      .catch((falha) => setErro(falha.message))
      .finally(() => setCarregando(false));
  }, [idCrianca]);

  function alterar(evento) {
    const { name, value, type, checked } = evento.target;
    const proximo = valorDoCampo(name, value, type, checked);
    setDados((atual) => ({
      ...atual,
      [name]: proximo,
    }));
    if (name === "estado") setAvisoEstado("");
    if (name === "cep") {
      setAvisoCep("");
      if (cepCompleto(proximo)) preencherCep(proximo);
      else {
        ultimoCep.current = "";
        setAvisoRua("");
        setAvisoEstado("");
      }
    }
  }

  function sairDoCep(evento) {
    const valor = valorDoCampo("cep", evento.target.value, "text", false);
    if (cepCompleto(valor)) preencherCep(valor);
  }

  async function preencherCep(cep) {
    const digitos = String(cep).replace(/\D/g, "");
    if (ultimoCep.current === digitos) return;
    ultimoCep.current = digitos;
    setErro("");
    setAvisoEstado("");
    setAvisoCep("");
    try {
      const endereco = await enderecoDoCep(cep);
      setDados((atual) => (mesmoCep(atual.cep, cep) ? aplicarEndereco(atual, endereco) : atual));
      setAvisoRua(
        endereco.rua ? "Coloque o número no final." : "Este CEP não traz a rua. Escreva a rua e o número.",
      );
    } catch (falha) {
      if (ultimoCep.current === digitos) ultimoCep.current = "";
      setAvisoRua("");
      setDados((atual) => (mesmoCep(atual.cep, cep) ? limparEndereco(atual) : atual));
      if (falha.estadoInvalido) {
        setAvisoEstado(falha.message);
        return;
      }
      setAvisoCep(falha.message || "Não foi possível consultar o CEP.");
    }
  }

  async function cadastrar(evento) {
    evento.preventDefault();
    setErro("");
    if (!cpfCompleto(dados.cpf) || !cpfCompleto(dados.cpfCrianca)) {
      setErro("Cada CPF precisa ter 11 números.");
      return;
    }
    if (!telefoneCompleto(dados.telefone)) {
      setErro("Informe o telefone com DDD, só com números.");
      return;
    }
    if (!cepCompleto(dados.cep)) {
      setErro("Informe o CEP com 8 números.");
      return;
    }
    const idade = idadeEmAnos(dados.nascimento);
    if (idade === null || idade < 7 || idade > 12) {
      setErro("A criança precisa ter entre 7 e 12 anos.");
      return;
    }
    setEnviando(true);
    try {
      const resultado = await cadastrarCrianca(dados);
      onConcluir({
        perfil: "usuario",
        id: resultado.cuidador.id_usuario,
        nome: resultado.cuidador.nome,
        email: resultado.cuidador.email,
      });
    } catch (falha) {
      setErro(falha.message || "Não foi possível gravar a criança.");
    } finally {
      setEnviando(false);
    }
  }

  async function conectar(idoso) {
    setErro("");
    setEnviando(true);
    try {
      await conectarCriancaIdoso({
        idCrianca,
        idIdoso: idoso.id_usuario,
        idInstituicao: idoso.instituicoes[0],
      });
      setConectados((atual) => [...atual, String(idoso.id_usuario)]);
    } catch (falha) {
      setErro(falha.message || "Não foi possível criar o encontro.");
    } finally {
      setEnviando(false);
    }
  }

  const criancaEscolhida = criancas.find((item) => String(item.id_usuario) === String(idCrianca));

  return (
    <div className="grade">
      <Painel
        chamada={
          <aside className="chamada chamada-rosa">
            <h2>Um encontro começa com um convite.</h2>
            <p>
              O responsável escolhe uma pessoa idosa que já
              <br />
              frequenta a mesma instituição da criança.
            </p>
          </aside>
        }
      />
      <section className="cartao cartao-form">
        <button type="button" className="voltar" onClick={onVoltar}>
          ← Alterar perfil
        </button>
        <h2>Conectar a criança</h2>
        <p className="subtitulo">
          A lista mostra só pessoas idosas da mesma instituição.
        </p>

        {criancas.length > 0 && (
          <label className="campo">
            Criança
            <select
              value={idCrianca}
              onChange={(evento) => {
                setCarregando(Boolean(evento.target.value));
                setIdCrianca(evento.target.value);
                setMostrarCadastro(false);
              }}
            >
              <option value="">Selecione a criança</option>
              {criancas.map((item) => (
                <option key={item.id_usuario} value={item.id_usuario}>
                  {item.nome}
                </option>
              ))}
            </select>
          </label>
        )}

        {idCrianca && (
          <div className="bloco">
            <h3 className="faixa faixa-rosa">
              Pessoas idosas para {criancaEscolhida?.nome || "esta criança"}
            </h3>
            {carregando && <p className="nota-final">Buscando na instituição...</p>}
            {!carregando && idosos.length === 0 && (
              <p className="nota-final">
                Nenhuma pessoa idosa divide uma instituição com esta criança.
              </p>
            )}
            <div className="conexoes">
              {idosos.map((idoso) => {
                const ligado = conectados.includes(String(idoso.id_usuario));
                return (
                  <article key={idoso.id_usuario} className="conexao-item">
                    <div>
                      <h4>{idoso.nome}</h4>
                      <p>{idoso.data_nascimento || "Data de nascimento não informada"}</p>
                    </div>
                    <button type="button" onClick={() => conectar(idoso)} disabled={enviando || ligado}>
                      {ligado ? "Conectado" : "Conectar"}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {!mostrarCadastro && (
          <button type="button" className="voltar" onClick={() => setMostrarCadastro(true)}>
            Cadastrar outra criança
          </button>
        )}

        {mostrarCadastro && (
          <form onSubmit={cadastrar}>
            <section className="bloco">
              <h3 className="faixa faixa-rosa">01&nbsp;&nbsp;&nbsp;Seus dados • responsável</h3>
              <div className="campos">
                <label className="campo">
                  Seu nome completo
                  <input name="nome" value={dados.nome} onChange={alterar} required />
                </label>
                <label className="campo">
                  Seu e-mail
                  <input type="email" name="email" value={dados.email} onChange={alterar} required />
                </label>
                <div className="linha">
                  <label className="campo">
                    Seu telefone
                    <input
                      name="telefone"
                      value={dados.telefone}
                      onChange={alterar}
                      placeholder="(00) 00000-0000"
                      inputMode="numeric"
                      autoComplete="tel"
                      maxLength={15}
                      required
                    />
                  </label>
                  <label className="campo">
                    Vínculo com a criança
                    <select name="vinculo" value={dados.vinculo} onChange={alterar} required>
                      <option value="">Selecione seu vínculo</option>
                      {VINCULOS_IDOSO.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="campo">
                  Seu CPF
                  <input
                    name="cpf"
                    value={dados.cpf}
                    onChange={alterar}
                    placeholder="000.000.000-00"
                    inputMode="numeric"
                    maxLength={14}
                    required
                  />
                </label>
                <label className="campo">
                  Crie sua senha
                  <input type="password" name="senha" value={dados.senha} onChange={alterar} minLength={8} required />
                </label>
              </div>
            </section>

            <section className="bloco">
              <h3 className="faixa faixa-rosa">02&nbsp;&nbsp;&nbsp;Dados da criança</h3>
              <div className="campos">
                <label className="campo">
                  Nome completo da criança
                  <input name="nomeCrianca" value={dados.nomeCrianca} onChange={alterar} required />
                </label>
                <label className="campo">
                  CPF da criança
                  <input
                    name="cpfCrianca"
                    value={dados.cpfCrianca}
                    onChange={alterar}
                    placeholder="000.000.000-00"
                    inputMode="numeric"
                    maxLength={14}
                    required
                  />
                </label>
                <div className="linha">
                  <label className="campo">
                    Data de nascimento (7 a 12 anos)
                    <input
                      type="date"
                      name="nascimento"
                      value={dados.nascimento}
                      onChange={alterar}
                      min={nascimentoCrianca.min}
                      max={nascimentoCrianca.max}
                      required
                    />
                  </label>
                  <label className="campo">
                    Cidade
                    <input name="cidade" value={dados.cidade} onChange={alterar} required />
                  </label>
                </div>
                <div className="linha">
                  <label className="campo">
                    CEP
                    <input
                      name="cep"
                      value={dados.cep}
                      onChange={alterar}
                      onBlur={sairDoCep}
                      placeholder="00000-000"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={9}
                      required
                    />
                    {avisoCep && (
                      <p className="aviso-estado" role="alert">
                        {avisoCep}
                      </p>
                    )}
                  </label>
                  <label className="campo">
                    Bairro
                    <input name="bairro" value={dados.bairro} onChange={alterar} placeholder="Bairro" />
                  </label>
                </div>
                <label className="campo">
                  Rua
                  <input name="rua" value={dados.rua} onChange={alterar} placeholder="Rua e número" required />
                  {avisoRua && <p className="aviso-numero">{avisoRua}</p>}
                </label>
                <label className="campo">
                  Estado participante
                  <select name="estado" value={dados.estado} onChange={alterar} required>
                    <option value="">Selecione o estado</option>
                    {ESTADOS.map((estado) => (
                      <option key={estado} value={estado}>
                        {estado}
                      </option>
                    ))}
                  </select>
                  {avisoEstado && (
                    <p className="aviso-estado" role="alert">
                      {avisoEstado}
                    </p>
                  )}
                </label>
                <label className="campo">
                  Instituição
                  <select name="instituicao" value={dados.instituicao} onChange={alterar} required>
                    <option value="">Selecione a instituição</option>
                    {instituicoes.map((item) => (
                      <option key={item.id_instituicao} value={item.id_instituicao}>
                        {item.nome}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            <div className="finalizacao">
              <label className="termo">
                <input type="checkbox" name="termos" checked={dados.termos} onChange={alterar} required />
                <span>
                  Declaro ter autorização para cadastrar esta criança e concordo com os Termos de uso e a
                  Política de privacidade.
                </span>
              </label>
              <button type="submit" className="concluir" disabled={enviando}>
                {enviando ? "Gravando..." : "Continuar para a conexão"}
              </button>
            </div>
          </form>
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
