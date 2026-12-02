import { useEffect, useRef, useState } from "react";
import Painel from "../componentes/Painel.jsx";
import { ESTADOS, VINCULOS_IDOSO } from "../dados/opcoes.js";
import { cadastrarPessoaIdosa } from "../services/api.js";
import { listarInstituicoes } from "../services/instituicao.js";
import { aplicarEndereco, enderecoDoCep, limparEndereco, mesmoCep } from "../services/via_cep.js";
import { cepCompleto, cpfCompleto, dataAnosAtras, dataCompleta, telefoneCompleto, valorDoCampo } from "../utils/campos.js";

const inicial = {
  nome: "",
  email: "",
  telefone: "",
  cpf: "",
  vinculo: "",
  senha: "",
  nomeIdoso: "",
  cpfIdoso: "",
  nascimento: "",
  cep: "",
  bairro: "",
  rua: "",
  cidade: "",
  estado: "",
  instituicao: "",
  termos: false,
};

export default function CadastroIdoso({ onVoltar, onConcluir }) {
  const [dados, setDados] = useState(inicial);
  const [instituicoes, setInstituicoes] = useState([]);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [avisoRua, setAvisoRua] = useState("");
  const [avisoCep, setAvisoCep] = useState("");
  const [avisoEstado, setAvisoEstado] = useState("");
  const ultimoCep = useRef("");
  const [temResponsavel, setTemResponsavel] = useState(null);

  useEffect(() => {
    listarInstituicoes()
      .then((resposta) => setInstituicoes(resposta.instituicoes || []))
      .catch(() => setInstituicoes([]));
  }, []);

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

  async function enviar(evento) {
    evento.preventDefault();
    setErro("");
    setEnviado(false);
    if (temResponsavel === null) return;
    if (temResponsavel) {
      if (!cpfCompleto(dados.cpf) || !cpfCompleto(dados.cpfIdoso)) {
        setErro("Cada CPF precisa ter 11 números.");
        return;
      }
    } else if (!cpfCompleto(dados.cpfIdoso)) {
      setErro("O CPF precisa ter 11 números.");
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
    if (!dataCompleta(dados.nascimento)) {
      setErro("Informe a data de nascimento completa.");
      return;
    }
    setEnviando(true);
    try {
      const resultado = await cadastrarPessoaIdosa({ ...dados, comResponsavel: temResponsavel });
      const conta = resultado.cuidador || resultado.idoso;
      setEnviado(true);
      onConcluir({
        perfil: "usuario",
        id: conta.id_usuario,
        nome: conta.nome,
        email: conta.email,
      });
    } catch (falha) {
      setErro(falha.message || "Não foi possível gravar o cadastro.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grade">
      <Painel
        chamada={
          <aside className="chamada chamada-azul">
            <h2>Uma rede de cuidado e conexão.</h2>
            <p>
              {temResponsavel === false
                ? "A conta fica no nome da pessoa idosa, com o e-mail, o telefone e a senha dela."
                : "A conta pertence ao cuidador ou responsável. A pessoa idosa fica vinculada a esse cadastro."}
            </p>
          </aside>
        }
      />
      <form className="cartao cartao-form" onSubmit={enviar}>
        <button type="button" className="voltar" onClick={onVoltar}>
          ← Alterar perfil
        </button>
        <h2>Cadastro da pessoa idosa</h2>
        <p className="subtitulo">
          {temResponsavel === null
            ? "Nem toda pessoa idosa precisa de um responsável."
            : temResponsavel
              ? "O cuidador ou responsável preenche os dois conjuntos de dados."
              : "Informe os dados da pessoa idosa, com o e-mail, o telefone e a senha dela."}
        </p>

        {temResponsavel === null ? (
          <div className="escolha-responsavel">
            <button type="button" className="opcao-responsavel" onClick={() => setTemResponsavel(true)}>
              Sim, tem responsável
            </button>
            <button
              type="button"
              className="opcao-responsavel opcao-responsavel-secundaria"
              onClick={() => setTemResponsavel(false)}
            >
              Não tem responsável
            </button>
          </div>
        ) : (
          <>
        <button type="button" className="voltar" onClick={() => setTemResponsavel(null)}>
          ← Alterar resposta
        </button>

        {temResponsavel && (
        <section className="bloco">
          <h3 className="faixa faixa-azul">01&nbsp;&nbsp;&nbsp;Seus dados • cuidador(a) ou responsável</h3>
          <div className="campos">
            <label className="campo">
              Seu nome completo
              <input
                name="nome"
                value={dados.nome}
                onChange={alterar}
                placeholder="Nome de quem está fazendo o cadastro"
                autoComplete="name"
                required
              />
            </label>
            <label className="campo">
              Seu e-mail
              <input
                type="email"
                name="email"
                value={dados.email}
                onChange={alterar}
                placeholder="seunome@exemplo.com"
                autoComplete="email"
                required
              />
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
                Vínculo com a pessoa idosa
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
                autoComplete="off"
                maxLength={14}
                required
              />
            </label>
            <label className="campo">
              Crie sua senha
              <input
                type="password"
                name="senha"
                value={dados.senha}
                onChange={alterar}
                placeholder="Pelo menos 8 caracteres"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
          </div>
        </section>
        )}

        <section className="bloco">
          <h3 className="faixa faixa-azul">
            {temResponsavel ? "02\u00A0\u00A0\u00A0Dados da pessoa idosa" : "Dados da pessoa idosa"}
          </h3>
          <div className="campos">
            {!temResponsavel && (
              <>
                <label className="campo">
                  E-mail
                  <input
                    type="email"
                    name="email"
                    value={dados.email}
                    onChange={alterar}
                    placeholder="seunome@exemplo.com"
                    autoComplete="email"
                    required
                  />
                </label>
                <label className="campo">
                  Telefone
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
                  Senha
                  <input
                    type="password"
                    name="senha"
                    value={dados.senha}
                    onChange={alterar}
                    placeholder="Pelo menos 8 caracteres"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </label>
              </>
            )}
            <label className="campo">
              Nome completo da pessoa idosa
              <input
                name="nomeIdoso"
                value={dados.nomeIdoso}
                onChange={alterar}
                placeholder="Nome da pessoa que será cadastrada"
                required
              />
            </label>
            <label className="campo">
              CPF da pessoa idosa
              <input
                name="cpfIdoso"
                value={dados.cpfIdoso}
                onChange={alterar}
                placeholder="000.000.000-00"
                inputMode="numeric"
                autoComplete="off"
                maxLength={14}
                required
              />
            </label>
            <div className="linha">
              <label className="campo">
                Data de nascimento
                <input
                  type="date"
                  name="nascimento"
                  value={dados.nascimento}
                  onChange={alterar}
                  min="1900-01-01"
                  max={dataAnosAtras(60)}
                  required
                />
              </label>
              <label className="campo">
                Cidade
                <input
                  name="cidade"
                  value={dados.cidade}
                  onChange={alterar}
                  placeholder="Cidade onde reside"
                  required
                />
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
                <input
                  name="bairro"
                  value={dados.bairro}
                  onChange={alterar}
                  placeholder="Bairro"
                />
              </label>
            </div>
            <label className="campo">
              Rua
              <input
                name="rua"
                value={dados.rua}
                onChange={alterar}
                placeholder="Rua e número"
                required
              />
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
              Instituição vinculada (opcional)
              <select name="instituicao" value={dados.instituicao} onChange={alterar}>
                <option value="">Selecione uma instituição</option>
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
            <input
              type="checkbox"
              name="termos"
              checked={dados.termos}
              onChange={alterar}
              required
            />
            <span>
              Declaro ter autorização para cadastrar esta pessoa e concordo
              com os Termos de uso e a Política de privacidade.
            </span>
          </label>
          <button type="submit" className="concluir" disabled={enviando}>
            {enviando ? "Gravando..." : "Concluir cadastro"}
          </button>
          <p className="nota-final">
            Os dados pessoais devem ser acessados apenas por pessoas autorizadas.
          </p>
          {erro && (
            <p className="nota-final nota-erro" role="alert">
              {erro}
            </p>
          )}
          {enviado && (
            <p className="nota-final" role="status">
              Cadastro gravado na API.
            </p>
          )}
        </div>
          </>
        )}
      </form>
    </div>
  );
}
