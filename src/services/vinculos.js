import { requisicao } from "./api.js";
import { papelDaConta } from "./encontros_conta.js";

async function listaOuVazia(caminho, chave) {
  try {
    const resposta = await requisicao(caminho);
    return resposta[chave] || [];
  } catch (erro) {
    if (erro.status === 404) return [];
    throw erro;
  }
}

function idDoNome(tipos, nome) {
  const tipo = tipos.find((item) => String(item.nome).toLowerCase() === nome);
  return tipo ? String(tipo.id_tipo_usuario) : "";
}

/** Pessoas que esta conta pode ligar a uma instituição, e os vínculos já gravados. */
export async function carregarConexoes(sessao) {
  const papel = await papelDaConta(sessao);
  const [usuarios, instituicoes, vinculos, tipos] = await Promise.all([
    listaOuVazia("/usuarios", "usuarios"),
    listaOuVazia("/instituicoes", "instituicoes"),
    listaOuVazia("/usuarios-instituicoes", "usuarios_instituicoes"),
    listaOuVazia("/tipos-usuario", "tipos_usuario"),
  ]);
  const idCrianca = idDoNome(tipos, "crianca");
  const idIdoso = idDoNome(tipos, "idoso");
  const eu = usuarios.find((item) => String(item.id_usuario) === String(sessao.id));
  let modo = "nenhum";
  let pessoas = [];

  if (papel === "cuidador") {
    modo = "responsavel";
    pessoas = usuarios.filter(
      (item) =>
        String(item.id_cuidador) === String(sessao.id) &&
        [idCrianca, idIdoso].includes(String(item.id_tipo_usuario)),
    );
  } else if (papel === "idoso" && !String(eu?.id_cuidador || "").trim()) {
    modo = "proprio";
    if (eu) pessoas = [eu];
  } else if (papel === "idoso" || papel === "crianca") {
    modo = "com-responsavel";
    if (eu) pessoas = [eu];
  } else if (papel === "instituicao") {
    modo = "instituicao";
  }

  return { modo, pessoas, instituicoes, vinculos, idCrianca, idIdoso };
}

export function conectarInstituicao(idUsuario, idInstituicao) {
  return requisicao("/usuarios-instituicoes", {
    method: "POST",
    body: { id_usuario: idUsuario, id_instituicao: idInstituicao },
  });
}
