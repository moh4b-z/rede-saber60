import { useRef, useState } from "react";
import Painel from "../componentes/Painel.jsx";
import { ESTADOS, PUBLICOS, TIPOS_INSTITUICAO } from "../dados/opcoes.js";
import { cadastrarInstituicao } from "../services/api.js";
import { aplicarEndereco, enderecoDoCep, limparEndereco, mesmoCep } from "../services/via_cep.js";
import { cepCompleto, telefoneCompleto, valorDoCampo } from "../utils/campos.js";

const inicial = {
  nome: "",
  cnpj: "",
  tipo: "",
  cidade: "",
  estado: "",
  endereco: "",
  cep: "",
  bairro: "",
  publico: "",
  responsavel: "",
  email: "",
  telefone: "",
  cargo: "",
  senha: "",
  termos: false,
};

export default function CadastroInstituicao({ onVoltar, onConcluir }) {
  const [dados, setDados] = useState(inicial);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [avisoRua, setAvisoRua] = useState("");
  const [avisoCep, setAvisoCep] = useState("");
  const [avisoEstado, setAvisoEstado] = useState("");
  const ultimoCep = useRef("");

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
    if (!telefoneCompleto(dados.telefone)) {
      setErro("Informe o telefone com DDD, só com números.");
      return;
    }
    if (!cepCompleto(dados.cep)) {
      setErro("Informe o CEP com 8 números.");
      return;
    }
    setEnviando(true);
    try {
      const instituicao = await cadastrarInstituicao(dados);
      setEnviado(true);
      onConcluir({
        perfil: "instituicao",
        id: instituicao.id_instituicao,
        nome: instituicao.nome,
        email: instituicao.email,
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
          <aside className="chamada chamada-areia">
            <h2>Sua instituição também faz parte.</h2>
            <p>
              Conecte gerações, compartilhe saberes e fortaleça
              <br />
              a rede de cuidado no Brasil.
            </p>
          </aside>
        }
      />
      <form className="cartao cartao-form cartao-instituicao" onSubmit={enviar}>
        <button type="button" className="voltar" onClick={onVoltar}>
          ← Alterar perfil
        </button>
        <h2>Cadastro da instituição</h2>
        <p className="subtitulo">Cadastre sua instituição e o responsável pela conta.</p>

        <section className="bloco">
          <h3 className="faixa faixa-areia">01&nbsp;&nbsp;&nbsp;Dados da instituição</h3>
          <div className="campos">
            <label className="campo campo-regular">
              Nome da instituição
              <input
                name="nome"
                value={dados.nome}
                onChange={alterar}
                placeholder="Nome pelo qual a instituição é conhecida"
                required
              />
            </label>
            <div className="linha">
              <label className="campo campo-regular">
                CNPJ
                <input
                  name="cnpj"
                  value={dados.cnpj}
                  onChange={alterar}
                  placeholder="00.000.000/0000-00"
                  required
                />
              </label>
              <label className="campo campo-regular">
                Tipo de instituição
                <select name="tipo" value={dados.tipo} onChange={alterar} required>
                  <option value="">Selecione o tipo</option>
                  {TIPOS_INSTITUICAO.map((tipo) => (
                    <option key={tipo} value={tipo}>
                      {tipo}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="linha">
              <label className="campo campo-regular">
                Cidade
                <input
                  name="cidade"
                  value={dados.cidade}
                  onChange={alterar}
                  placeholder="Cidade onde está localizada"
                  required
                />
              </label>
              <label className="campo campo-regular">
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
            </div>
            <div className="linha">
              <label className="campo campo-regular">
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
              <label className="campo campo-regular">
                Bairro
                <input name="bairro" value={dados.bairro} onChange={alterar} placeholder="Bairro" />
              </label>
            </div>
            <label className="campo campo-regular">
              Endereço
              <input
                name="endereco"
                value={dados.endereco}
                onChange={alterar}
                placeholder="Rua e número"
                required
              />
              {avisoRua && <p className="aviso-numero">{avisoRua}</p>}
            </label>
            <label className="campo campo-regular">
              Público atendido
              <select name="publico" value={dados.publico} onChange={alterar} required>
                <option value="">Selecione o público</option>
                {PUBLICOS.map((publico) => (
                  <option key={publico} value={publico}>
                    {publico}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="bloco">
          <h3 className="faixa faixa-azul">02&nbsp;&nbsp;&nbsp;Responsável pela instituição</h3>
          <div className="campos">
            <label className="campo campo-regular">
              Nome completo
              <input
                name="responsavel"
                value={dados.responsavel}
                onChange={alterar}
                placeholder="Nome de quem representa a instituição"
                autoComplete="name"
                required
              />
            </label>
            <label className="campo campo-regular">
              E-mail institucional
              <input
                type="email"
                name="email"
                value={dados.email}
                onChange={alterar}
                placeholder="seunome@instituicao.com.br"
                autoComplete="email"
                required
              />
            </label>
            <div className="linha">
              <label className="campo campo-regular">
                Telefone de contato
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
              <label className="campo campo-regular">
                Cargo ou função
                <input
                  name="cargo"
                  value={dados.cargo}
                  onChange={alterar}
                  placeholder="Seu vínculo com a instituição"
                  required
                />
              </label>
            </div>
            <label className="campo campo-regular">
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
              Declaro que represento esta instituição e concordo com os Termos de uso e a Política de
              privacidade.
            </span>
          </label>
          <button type="submit" className="concluir concluir-instituicao" disabled={enviando}>
            {enviando ? "Gravando..." : "Concluir cadastro"}
          </button>
          <p className="nota-final">
            Os dados da instituição poderão ser gerenciados pelo responsável cadastrado.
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
      </form>
    </div>
  );
}
