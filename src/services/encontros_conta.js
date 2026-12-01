import { requisicao } from "./api.js";

async function listaOuVazia(caminho, chave) {
  try {
    const resposta = await requisicao(caminho);
    return resposta[chave] || [];
  } catch (erro) {
    if (erro.status === 404) return [];
    throw erro;
  }
}

async function idDoTipo(nome) {
  const tipos = await listaOuVazia("/tipos-usuario", "tipos_usuario");
  const tipo = tipos.find((item) => String(item.nome).toLowerCase() === nome);
  return tipo ? String(tipo.id_tipo_usuario) : "";
}

/** cuidador, idoso, crianca ou instituicao, a partir da conta já autenticada. */
export async function papelDaConta(sessao) {
  if (sessao.perfil === "instituicao") return "instituicao";
  const [idCuidador, idIdoso, idCrianca, usuario] = await Promise.all([
    idDoTipo("cuidador"),
    idDoTipo("idoso"),
    idDoTipo("crianca"),
    requisicao(`/usuarios/${sessao.id}`),
  ]);
  const tipo = String(usuario.usuario?.id_tipo_usuario);
  if (tipo === idCuidador) return "cuidador";
  if (tipo === idIdoso) return "idoso";
  if (tipo === idCrianca) return "crianca";
  return "usuario";
}

export async function carregarEncontros(sessao) {
  const papel = await papelDaConta(sessao);
  const [usuarios, instituicoes, encontros] = await Promise.all([
    listaOuVazia("/usuarios", "usuarios"),
    listaOuVazia("/instituicoes", "instituicoes"),
    listaOuVazia("/encontros", "encontros"),
  ]);
  const nomes = new Map(usuarios.map((item) => [String(item.id_usuario), item.nome]));
  const locais = new Map(instituicoes.map((item) => [String(item.id_instituicao), item.nome]));
  const idCrianca = await idDoTipo("crianca");
  const criancas = usuarios.filter(
    (item) =>
      String(item.id_tipo_usuario) === idCrianca && String(item.id_cuidador) === String(sessao.id),
  );

  let visiveis = encontros;
  if (papel === "cuidador") {
    const ids = new Set(criancas.map((item) => String(item.id_usuario)));
    visiveis = encontros.filter((item) => ids.has(String(item.id_crianca)));
  } else if (papel === "idoso") {
    visiveis = encontros.filter((item) => String(item.id_idoso) === String(sessao.id));
  } else if (papel === "crianca") {
    visiveis = encontros.filter((item) => String(item.id_crianca) === String(sessao.id));
  } else if (papel === "instituicao") {
    visiveis = encontros.filter((item) => String(item.id_instituicao) === String(sessao.id));
  }

  visiveis.sort((a, b) => String(a.data_encontro).localeCompare(String(b.data_encontro)));

  return { papel, criancas, encontros: visiveis, nomes, locais };
}

export async function idososParaCrianca(idCrianca) {
  try {
    const resposta = await requisicao(`/usuarios/${idCrianca}/idosos`);
    return resposta.idosos || [];
  } catch (erro) {
    if (erro.status === 404) return [];
    throw erro;
  }
}

/** Grava o encontro e vincula o responsável que o marcou. */
export async function agendarEncontro({ idCrianca, idIdoso, idInstituicao, data, idCuidador }) {
  const criado = await requisicao("/encontros", {
    method: "POST",
    body: {
      id_crianca: idCrianca,
      id_idoso: idIdoso,
      id_instituicao: idInstituicao,
      data_encontro: data,
      status: "agendado",
    },
  });
  const encontro = criado.encontro;
  try {
    await requisicao("/encontros-cuidadores", {
      method: "POST",
      body: {
        id_encontro: encontro.id_encontro,
        id_usuario: idCuidador,
      },
    });
  } catch (erro) {
    await requisicao(`/encontros/${encontro.id_encontro}`, { method: "DELETE" }).catch(() => {});
    throw erro;
  }
  return encontro;
}

export async function cancelarEncontro(encontro) {
  await requisicao(`/encontros/${encontro.id_encontro}`, {
    method: "PUT",
    body: {
      id_crianca: encontro.id_crianca,
      id_idoso: encontro.id_idoso,
      id_instituicao: encontro.id_instituicao,
      data_encontro: encontro.data_encontro,
      status: "cancelado",
    },
  });
}
