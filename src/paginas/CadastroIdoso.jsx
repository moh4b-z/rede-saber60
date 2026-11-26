import { useState } from "react";
import Painel from "../componentes/Painel.jsx";
import { ESTADOS, VINCULOS_IDOSO } from "../dados/opcoes.js";

const inicial = {
  nome: "",
  email: "",
  telefone: "",
  vinculo: "",
  senha: "",
  nomeIdoso: "",
  nascimento: "",
  cidade: "",
  estado: "",
  instituicao: "",
  termos: false,
};

export default function CadastroIdoso({ onVoltar }) {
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
          <aside className="chamada chamada-azul">
            <h2>Uma rede de cuidado e conexão.</h2>
            <p>
              A conta pertence ao cuidador ou responsável. A pessoa
              <br />
              idosa fica vinculada a esse cadastro.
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
          O cuidador ou responsável preenche os dois conjuntos de dados.
        </p>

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
                  autoComplete="tel"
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

        <section className="bloco">
          <h3 className="faixa faixa-azul">02&nbsp;&nbsp;&nbsp;Dados da pessoa idosa</h3>
          <div className="campos">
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
            <div className="linha">
              <label className="campo">
                Data de nascimento
                <input
                  name="nascimento"
                  value={dados.nascimento}
                  onChange={alterar}
                  placeholder="DD / MM / AAAA"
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
            </label>
            <label className="campo">
              Instituição vinculada (opcional)
              <select name="instituicao" value={dados.instituicao} onChange={alterar}>
                <option value="">Selecione uma instituição</option>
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
          <button type="submit" className="concluir">
            Concluir cadastro
          </button>
          <p className="nota-final">
            Os dados pessoais devem ser acessados apenas por pessoas autorizadas.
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
