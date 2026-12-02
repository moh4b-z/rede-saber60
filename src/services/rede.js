import { requisicao } from "./api.js";
import { REDE } from "../dados/rede.js";

async function listaOuVazia(caminho, chave) {
  let resposta;
  try {
    resposta = await requisicao(caminho);
  } catch (erro) {
    if (erro.status === 404) return [];
    throw erro;
  }
  if (!resposta || !Array.isArray(resposta[chave])) {
    throw new Error(`Resposta inválida ao carregar ${caminho}.`);
  }
  return resposta[chave];
}

// A API atual omite o estado do endereço; os CEPs identificam os estados participantes.
function estadoPorCep(cep) {
  const codigo = String(cep ?? "").replace(/\D/g, "");
  if (codigo.length !== 8) return undefined;

  const prefixo = Number(codigo.slice(0, 2));
  const faixa = [
    { minimo: 49, maximo: 49, id: "se" },
    { minimo: 50, maximo: 56, id: "pe" },
    { minimo: 57, maximo: 57, id: "al" },
    { minimo: 58, maximo: 58, id: "pb" },
    { minimo: 64, maximo: 64, id: "pi" },
    { minimo: 90, maximo: 99, id: "rs" },
  ].find((item) => prefixo >= item.minimo && prefixo <= item.maximo);

  return REDE.find((item) => item.id === faixa?.id);
}

function estadoDoEndereco(valor, cep) {
  const estado = String(valor ?? "").trim().toLowerCase();
  return REDE.find(
    (item) => item.nome.toLowerCase() === estado || item.sigla.toLowerCase() === estado,
  ) || estadoPorCep(cep);
}

function id(valor) {
  return String(valor ?? "").trim();
}

export async function carregarRede() {
  const [instituicoes, usuarios, vinculos, tipos, enderecos] = await Promise.all([
    listaOuVazia("/instituicoes", "instituicoes"),
    listaOuVazia("/usuarios", "usuarios"),
    listaOuVazia("/usuarios-instituicoes", "usuarios_instituicoes"),
    listaOuVazia("/tipos-usuario", "tipos_usuario"),
    listaOuVazia("/enderecos", "enderecos"),
  ]);
  const tipoId = (nome) =>
    id(tipos.find((tipo) => String(tipo.nome).toLowerCase() === nome)?.id_tipo_usuario);
  const idosoId = tipoId("idoso");
  const criancaId = tipoId("crianca");
  const enderecoPorId = new Map(
    enderecos.map((endereco) => [id(endereco.id_endereco), endereco]),
  );
  const usuarioPorId = new Map(usuarios.map((usuario) => [id(usuario.id_usuario), usuario]));
  const estadosPorId = new Map(REDE.map((estado) => [estado.id, {
    ...estado,
    instituicoes: [],
    idosos: new Map(),
    criancas: new Map(),
  }]));
  const instituicaoPorId = new Map();

  for (const instituicao of instituicoes) {
    const instituicaoId = id(instituicao.id_instituicao);
    const endereco = enderecoPorId.get(id(instituicao.id_endereco));
    const estado = estadoDoEndereco(endereco?.estado, endereco?.cep);
    if (!instituicaoId || !estado) continue;

    const cidade = String(endereco.cidade ?? "").trim() || "Cidade não informada";
    const registro = {
      id: instituicaoId,
      nome: instituicao.nome || "Instituição sem nome",
      lugar: `${cidade} • ${estado.sigla}`,
      detalhe: "Instituição cadastrada na rede",
    };
    estadosPorId.get(estado.id).instituicoes.push(registro);
    instituicaoPorId.set(instituicaoId, { estado, registro });
  }

  for (const vinculo of vinculos) {
    const usuarioId = id(vinculo.id_usuario);
    const instituicao = instituicaoPorId.get(id(vinculo.id_instituicao));
    const usuario = usuarioPorId.get(usuarioId);
    if (!usuarioId || !usuario || !instituicao) continue;

    const categoria =
      idosoId && id(usuario.id_tipo_usuario) === idosoId
        ? "idosos"
        : criancaId && id(usuario.id_tipo_usuario) === criancaId
          ? "criancas"
          : null;
    if (!categoria) continue;

    const lista = estadosPorId.get(instituicao.estado.id)[categoria];
    let pessoa = lista.get(usuarioId);
    if (!pessoa) {
      pessoa = {
        id: usuarioId,
        lugar: instituicao.registro.lugar,
        instituicoes: new Set(),
      };
      lista.set(usuarioId, pessoa);
    }
    pessoa.instituicoes.add(instituicao.registro.nome);
  }

  return [...estadosPorId.values()].map((estado) => ({
    ...estado,
    idosos: [...estado.idosos.values()].map((pessoa, indice) => ({
      id: pessoa.id,
      nome: `Pessoa idosa ${String(indice + 1).padStart(2, "0")}`,
      lugar: pessoa.lugar,
      detalhe: `Vínculo: ${[...pessoa.instituicoes].join(", ")}`,
    })),
    criancas: [...estado.criancas.values()].map((pessoa, indice) => ({
      id: pessoa.id,
      nome: `Criança ${String(indice + 1).padStart(2, "0")}`,
      lugar: pessoa.lugar,
      detalhe: `Vínculo: ${[...pessoa.instituicoes].join(", ")}`,
    })),
  }));
}
