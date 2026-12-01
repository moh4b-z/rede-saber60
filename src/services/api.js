/** Começo da URL da API. Troque este valor para apontar para outro ambiente. */
// export const API_URL = "http://localhost:5000/v1";
export const API_URL = "https://rede-saber-60.onrender.com/v1";

/**
 * Envia uma requisição JSON para a API e devolve o corpo da resposta.
 * Lança um erro com status e dados quando a API responde com falha.
 */
export async function requisicao(caminho, { method = "GET", body } = {}) {
  const opcoes = {
    method,
    headers: { Accept: "application/json" },
  };

  if (body !== undefined) {
    opcoes.headers["Content-Type"] = "application/json";
    opcoes.body = JSON.stringify(body);
  }

  const resposta = await fetch(`${API_URL}${caminho}`, opcoes);
  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    const erro = new Error(dados?.message || "Falha na requisição.");
    erro.status = resposta.status;
    erro.dados = dados;
    throw erro;
  }

  return dados;
}

function digitos(valor) {
  return String(valor ?? "").replace(/\D/g, "");
}

function exigirCpf(valor, rotulo) {
  if (digitos(valor).length !== 11) {
    throw new Error(`${rotulo} precisa ter 11 números.`);
  }
}

function exigirData(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor || "")) {
    throw new Error("A data de nascimento precisa estar completa.");
  }
}

function exigirTelefone(valor) {
  const quantidade = digitos(valor).length;
  if (quantidade !== 10 && quantidade !== 11) {
    throw new Error("O telefone precisa ter DDD e o número completo.");
  }
}

function exigirCep(valor) {
  if (digitos(valor).length !== 8) {
    throw new Error("O CEP precisa ter 8 números.");
  }
}

function exigirEstado(valor) {
  const participantes = ["Alagoas", "Paraíba", "Pernambuco", "Piauí", "Rio Grande do Sul", "Sergipe"];
  if (!participantes.includes(valor)) {
    throw new Error("Estado inválido. O endereço precisa ser de um estado participante.");
  }
}

function exigirIdadeCrianca(valor) {
  exigirData(valor);
  const [ano, mes, dia] = valor.split("-").map(Number);
  const hoje = new Date();
  let idade = hoje.getFullYear() - ano;
  if (hoje < new Date(hoje.getFullYear(), mes - 1, dia)) idade -= 1;
  if (idade < 7 || idade > 12) {
    throw new Error("A criança precisa ter entre 7 e 12 anos.");
  }
}

async function listaOuVazia(caminho, chave) {
  try {
    const resposta = await requisicao(caminho);
    return resposta[chave] || [];
  } catch (erro) {
    if (erro.status === 404) return [];
    throw erro;
  }
}

/** Confere e-mail e senha de um usuário ou de uma instituição e devolve a conta, sem a senha. */
export async function entrar({ email, senha }) {
  const alvo = email.trim().toLowerCase();
  const usuarios = await listaOuVazia("/usuarios", "usuarios");
  const usuario = usuarios.find(
    (item) => String(item.email).trim().toLowerCase() === alvo && item.senha === senha,
  );
  if (usuario) {
    return {
      perfil: "usuario",
      id: usuario.id_usuario,
      nome: usuario.nome,
      email: usuario.email,
    };
  }

  const instituicoes = await listaOuVazia("/instituicoes", "instituicoes");
  const instituicao = instituicoes.find(
    (item) => String(item.email).trim().toLowerCase() === alvo && item.senha === senha,
  );
  if (instituicao) {
    return {
      perfil: "instituicao",
      id: instituicao.id_instituicao,
      nome: instituicao.nome,
      email: instituicao.email,
    };
  }

  throw new Error("E-mail ou senha não conferem.");
}

function endereco(dados) {
  return {
    cep: digitos(dados.cep),
    cidade: dados.cidade,
    bairro: dados.bairro ?? "",
    rua: dados.rua,
    estado: dados.estado,
  };
}

function usuario(dados) {
  return {
    nome: dados.nome,
    email: dados.email,
    senha: dados.senha,
    telefone: digitos(dados.telefone),
    id_tipo_usuario: dados.idTipoUsuario,
    cpf: digitos(dados.cpf),
    data_nascimento: dados.dataNascimento ?? "",
    genero: dados.genero ?? "",
    id_cuidador: dados.idCuidador ?? "",
    id_endereco: dados.idEndereco ?? "",
  };
}

async function idDoTipo(nome) {
  const resposta = await requisicao("/tipos-usuario");
  const tipo = (resposta.tipos_usuario || []).find(
    (item) => String(item.nome).toLowerCase() === nome,
  );
  if (!tipo) {
    throw new Error(`Tipo de usuário "${nome}" não encontrado.`);
  }
  return tipo.id_tipo_usuario;
}

/** Grava endereço, cuidador, pessoa idosa e, se houver, o vínculo com a instituição. */
export async function cadastrarPessoaIdosa(formulario) {
  if (formulario.comResponsavel) exigirCpf(formulario.cpf, "O CPF do responsável");
  exigirCpf(formulario.cpfIdoso, "O CPF da pessoa idosa");
  exigirTelefone(formulario.telefone);
  exigirCep(formulario.cep);
  exigirEstado(formulario.estado);
  exigirData(formulario.nascimento);
  const idIdoso = await idDoTipo("idoso");
  const enderecoCriado = await requisicao("/enderecos", {
    method: "POST",
    body: endereco(formulario),
  });
  const idEndereco = enderecoCriado.endereco.id_endereco;
  const contato = {
    email: formulario.email,
    senha: formulario.senha,
    telefone: formulario.telefone,
    idEndereco,
  };

  if (!formulario.comResponsavel) {
    const idoso = await requisicao("/usuarios", {
      method: "POST",
      body: usuario({
        ...contato,
        nome: formulario.nomeIdoso,
        idTipoUsuario: idIdoso,
        cpf: formulario.cpfIdoso,
        dataNascimento: formulario.nascimento,
      }),
    });
    if (formulario.instituicao) {
      await requisicao("/usuarios-instituicoes", {
        method: "POST",
        body: {
          id_usuario: idoso.usuario.id_usuario,
          id_instituicao: formulario.instituicao,
        },
      });
    }
    return { idoso: idoso.usuario, idEndereco };
  }

  const idCuidador = await idDoTipo("cuidador");
  const cuidador = await requisicao("/usuarios", {
    method: "POST",
    body: usuario({
      ...contato,
      nome: formulario.nome,
      idTipoUsuario: idCuidador,
      cpf: formulario.cpf,
    }),
  });
  const idoso = await requisicao("/usuarios", {
    method: "POST",
    body: usuario({
      ...contato,
      nome: formulario.nomeIdoso,
      idTipoUsuario: idIdoso,
      cpf: formulario.cpfIdoso,
      dataNascimento: formulario.nascimento,
      idCuidador: cuidador.usuario.id_usuario,
    }),
  });

  if (formulario.instituicao) {
    await requisicao("/usuarios-instituicoes", {
      method: "POST",
      body: {
        id_usuario: idoso.usuario.id_usuario,
        id_instituicao: formulario.instituicao,
      },
    });
  }

  return { cuidador: cuidador.usuario, idoso: idoso.usuario, idEndereco };
}

/** Grava o endereço e a instituição com os campos que a API persiste. */
export async function cadastrarInstituicao(formulario) {
  exigirTelefone(formulario.telefone);
  exigirCep(formulario.cep);
  exigirEstado(formulario.estado);
  const enderecoCriado = await requisicao("/enderecos", {
    method: "POST",
    body: endereco({
      cep: formulario.cep,
      cidade: formulario.cidade,
      bairro: formulario.bairro,
      rua: formulario.endereco,
      estado: formulario.estado,
    }),
  });
  const instituicao = await requisicao("/instituicoes", {
    method: "POST",
    body: {
      nome: formulario.nome,
      email: formulario.email,
      senha: formulario.senha,
      telefone: digitos(formulario.telefone),
      id_endereco: enderecoCriado.endereco.id_endereco,
    },
  });
  return instituicao.instituicao;
}

/** Crianças já gravadas. Lista vazia quando a API responde que não há usuários. */
export async function listarCriancas() {
  const idTipo = await idDoTipo("crianca");
  try {
    const resposta = await requisicao("/usuarios");
    return (resposta.usuarios || []).filter(
      (item) => String(item.id_tipo_usuario) === String(idTipo),
    );
  } catch (erro) {
    if (erro.status === 404) return [];
    throw erro;
  }
}

/** Idosos que dividem instituição com a criança. Lista vazia quando não há encontro possível. */
export async function listarIdososDisponiveis(idCrianca) {
  try {
    const resposta = await requisicao(`/usuarios/${idCrianca}/idosos`);
    return resposta.idosos || [];
  } catch (erro) {
    if (erro.status === 404) return [];
    throw erro;
  }
}

/** Grava o responsável, a criança e o vínculo dela com a instituição. */
export async function cadastrarCrianca(formulario) {
  if (!formulario.instituicao) {
    throw new Error("Escolha a instituição da criança.");
  }
  exigirCpf(formulario.cpf, "O CPF do responsável");
  exigirCpf(formulario.cpfCrianca, "O CPF da criança");
  exigirTelefone(formulario.telefone);
  exigirCep(formulario.cep);
  exigirEstado(formulario.estado);
  exigirIdadeCrianca(formulario.nascimento);
  const [idCuidador, idCriancaTipo] = await Promise.all([idDoTipo("cuidador"), idDoTipo("crianca")]);
  const enderecoCriado = await requisicao("/enderecos", {
    method: "POST",
    body: endereco(formulario),
  });
  const idEndereco = enderecoCriado.endereco.id_endereco;
  const contato = {
    email: formulario.email,
    senha: formulario.senha,
    telefone: formulario.telefone,
    idEndereco,
  };
  const cuidador = await requisicao("/usuarios", {
    method: "POST",
    body: usuario({
      ...contato,
      nome: formulario.nome,
      idTipoUsuario: idCuidador,
      cpf: formulario.cpf,
    }),
  });
  const crianca = await requisicao("/usuarios", {
    method: "POST",
    body: usuario({
      ...contato,
      nome: formulario.nomeCrianca,
      idTipoUsuario: idCriancaTipo,
      cpf: formulario.cpfCrianca,
      dataNascimento: formulario.nascimento,
      idCuidador: cuidador.usuario.id_usuario,
    }),
  });
  await requisicao("/usuarios-instituicoes", {
    method: "POST",
    body: {
      id_usuario: crianca.usuario.id_usuario,
      id_instituicao: formulario.instituicao,
    },
  });
  return { crianca: crianca.usuario, cuidador: cuidador.usuario };
}

/** Marca um encontro entre a criança e o idoso na instituição que eles compartilham. */
export async function conectarCriancaIdoso({ idCrianca, idIdoso, idInstituicao }) {
  const hoje = new Date().toISOString().slice(0, 10);
  const resposta = await requisicao("/encontros", {
    method: "POST",
    body: {
      id_crianca: idCrianca,
      id_idoso: idIdoso,
      id_instituicao: idInstituicao,
      data_encontro: hoje,
      status: "agendado",
    },
  });
  return resposta.encontro;
}
