import { estadoPorUf, nomeDoEstado } from "../utils/campos.js";

const VIA_CEP_URL = "https://viacep.com.br/ws";
const BRASIL_API_URL = "https://brasilapi.com.br/api/cep/v2";

function digitosDoCep(cep) {
  return String(cep ?? "").replace(/\D/g, "");
}

export function mesmoCep(atual, cep) {
  return digitosDoCep(atual) === digitosDoCep(cep);
}

async function consultarViaCep(digitos) {
  const resposta = await fetch(`${VIA_CEP_URL}/${digitos}/json/`);
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || !dados || dados.erro || !dados.localidade) return null;
  return {
    logradouro: dados.logradouro || "",
    bairro: dados.bairro || "",
    localidade: dados.localidade || "",
    uf: dados.uf || "",
  };
}

async function consultarBrasilApi(digitos) {
  const resposta = await fetch(`${BRASIL_API_URL}/${digitos}`);
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || !dados || !dados.city) return null;
  return {
    logradouro: dados.street || "",
    bairro: dados.neighborhood || "",
    localidade: dados.city || "",
    uf: dados.state || "",
  };
}

/** Consulta um CEP e devolve logradouro, bairro, cidade e UF. */
export async function buscarCep(cep) {
  const digitos = digitosDoCep(cep);

  if (digitos.length !== 8) {
    throw new Error("CEP inválido.");
  }

  try {
    const viaCep = await consultarViaCep(digitos);
    if (viaCep) return viaCep;
  } catch {
    /* A consulta seguinte cobre uma falha de rede. */
  }

  try {
    const brasilApi = await consultarBrasilApi(digitos);
    if (brasilApi) return brasilApi;
  } catch {
    /* As duas consultas falharam. */
  }

  throw new Error("CEP não encontrado.");
}

/** Traduz a resposta do ViaCEP para os campos de endereço do cadastro. */
export async function enderecoDoCep(cep) {
  const dados = await buscarCep(cep);
  const estado = estadoPorUf(dados.uf);
  if (!estado) {
    const nome = nomeDoEstado(dados.uf);
    const erro = new Error(
      nome ? `Estado inválido. O CEP é de ${nome}.` : "Estado inválido.",
    );
    erro.estadoInvalido = true;
    throw erro;
  }
  return {
    cidade: dados.localidade || "",
    rua: dados.logradouro || "",
    bairro: dados.bairro || "",
    estado,
  };
}

/** Aplica o endereço do ViaCEP nos campos que o formulário já possui. */
export function aplicarEndereco(atual, endereco) {
  const rua = endereco.rua || "";
  return {
    ...atual,
    cidade: endereco.cidade || atual.cidade,
    estado: endereco.estado || atual.estado,
    bairro: endereco.bairro || atual.bairro || "",
    ...("rua" in atual && rua ? { rua } : {}),
    ...("endereco" in atual && rua ? { endereco: rua } : {}),
  };
}

/** Tira cidade, estado e rua quando o CEP não é de um estado participante. */
export function limparEndereco(atual) {
  return {
    ...atual,
    cidade: "",
    estado: "",
    bairro: "",
    ...("rua" in atual ? { rua: "" } : {}),
    ...("endereco" in atual ? { endereco: "" } : {}),
  };
}
