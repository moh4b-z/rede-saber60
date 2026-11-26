import { useState } from "react";
import Painel from "../componentes/Painel.jsx";
import { ESTADOS, PUBLICOS, TIPOS_INSTITUICAO } from "../dados/opcoes.js";

const inicial = {
  nome: "",
  cnpj: "",
  tipo: "",
  cidade: "",
  estado: "",
  endereco: "",
  publico: "",
  responsavel: "",
  email: "",
  telefone: "",
  cargo: "",
  senha: "",
  termos: false,
};

export default function CadastroInstituicao({ onVoltar }) {
  const [dados, setDados] = useState(inicial);
  const [enviado, setEnviado] = useState(false);

  function alterar(evento) {
    const { name, value, type, checked } = evento.target;
    setDados((atual) => ({
      ...atual,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function enviar(evento) {
    evento.preventDefault();
    setEnviado(true);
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
              </label>
            </div>
            <label className="campo campo-regular">
              Endereço
              <input
                name="endereco"
                value={dados.endereco}
                onChange={alterar}
                placeholder="Rua, número e bairro"
                required
              />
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
                  autoComplete="tel"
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
          <button type="submit" className="concluir concluir-instituicao">
            Concluir cadastro
          </button>
          <p className="nota-final">
            Os dados da instituição poderão ser gerenciados pelo responsável cadastrado.
          </p>
          {enviado && (
            <p className="nota-final" role="status">
              Cadastro preenchido. A gravação na API entra na próxima etapa.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
