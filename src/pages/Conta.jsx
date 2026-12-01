import { useEffect, useState } from "react";
import Painel from "../componentes/Painel.jsx";
import { atualizarInstituicao, buscarInstituicao } from "../services/instituicao.js";
import { atualizarUsuario, buscarUsuario } from "../services/usuario.js";
import { apenasDigitos, mascararCpf, mascararTelefone, telefoneCompleto } from "../utils/campos.js";

export default function Conta({ sessao, onVoltar, onAtualizar, onSair }) {
  const instituicao = sessao.perfil === "instituicao";
  const [registro, setRegistro] = useState(null);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    let ativo = true;
    const buscar = instituicao ? buscarInstituicao(sessao.id) : buscarUsuario(sessao.id);
    buscar
      .then((resposta) => {
        if (!ativo) return;
        const dados = instituicao ? resposta.instituicao : resposta.usuario;
        setRegistro(dados);
        setNome(dados.nome || "");
        setEmail(dados.email || "");
        setTelefone(mascararTelefone(dados.telefone || ""));
      })
      .catch((falha) => {
        if (!ativo) return;
        setErro(
          falha.status === 404
            ? "Não encontramos esta conta."
            : falha.message || "Não foi possível carregar os dados.",
        );
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [sessao, instituicao]);

  async function salvar(evento) {
    evento.preventDefault();
    setErro("");
    setAviso("");
    if (!nome.trim() || !email.trim()) {
      setErro("Informe o nome e o e-mail.");
      return;
    }
    if (!telefoneCompleto(telefone)) {
      setErro("Informe o telefone com DDD, só com números.");
      return;
    }
    if (senha && senha.length < 8) {
      setErro("A nova senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    setEnviando(true);
    try {
      const corpo = instituicao
        ? {
            nome: nome.trim(),
            email: email.trim(),
            senha: senha || registro.senha,
            telefone: apenasDigitos(telefone),
            id_endereco: registro.id_endereco ?? "",
          }
        : {
            nome: nome.trim(),
            email: email.trim(),
            senha: senha || registro.senha,
            telefone: apenasDigitos(telefone),
            id_tipo_usuario: registro.id_tipo_usuario,
            cpf: registro.cpf,
            data_nascimento: registro.data_nascimento ?? "",
            genero: registro.genero ?? "",
            id_cuidador: registro.id_cuidador ?? "",
            id_endereco: registro.id_endereco ?? "",
          };
      if (instituicao) await atualizarInstituicao(sessao.id, corpo);
      else await atualizarUsuario(sessao.id, corpo);
      setRegistro({ ...registro, ...corpo });
      setSenha("");
      onAtualizar({
        perfil: sessao.perfil,
        id: sessao.id,
        nome: nome.trim(),
        email: email.trim(),
      });
      setAviso("Dados atualizados.");
    } catch (falha) {
      setErro(falha.message || "Não foi possível atualizar os dados.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grade">
      <Painel
        chamada={
          <aside className={`chamada ${instituicao ? "chamada-areia" : "chamada-azul"}`}>
            <h2>Sua conta permanece neste navegador.</h2>
            <p>Ela só se encerra quando você escolhe sair.</p>
          </aside>
        }
      />
      <form className="cartao cartao-form" onSubmit={salvar}>
        <button type="button" className="voltar" onClick={onVoltar}>
          ← Voltar
        </button>
        <h2>Alterar dados</h2>
        <p className="subtitulo">
          {instituicao
            ? "Atualize o nome, o e-mail, o telefone ou a senha da instituição."
            : "Atualize seu nome, e-mail, telefone ou senha."}
        </p>

        {carregando && <p className="subtitulo">Carregando...</p>}

        {registro && (
          <div className="campos bloco">
            <label className="campo">
              Nome
              <input value={nome} onChange={(evento) => setNome(evento.target.value)} required />
            </label>
            <label className="campo">
              E-mail
              <input
                type="email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                autoComplete="email"
                required
              />
            </label>
            <label className="campo">
              Telefone
              <input
                value={telefone}
                onChange={(evento) => setTelefone(mascararTelefone(evento.target.value))}
                placeholder="(00) 00000-0000"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={15}
                required
              />
            </label>
            {!instituicao && (
              <p className="aviso-numero">CPF {mascararCpf(registro.cpf)}. Este dado não é alterado por aqui.</p>
            )}
            <label className="campo">
              Nova senha
              <input
                type="password"
                value={senha}
                onChange={(evento) => setSenha(evento.target.value)}
                placeholder="Deixe em branco para manter a senha atual"
                autoComplete="new-password"
              />
            </label>
            <button type="submit" className="concluir" disabled={enviando}>
              {enviando ? "Gravando..." : "Salvar alterações"}
            </button>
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
        <div className="finalizacao">
          <button type="button" className="botao-contorno" onClick={onSair}>
            Sair da conta
          </button>
        </div>
      </form>
    </div>
  );
}
