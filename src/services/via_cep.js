import { estadoPorUf, nomeDoEstado } from "../utils/campos.js";

const VIA_CEP_URL = "https://viacep.com.br/ws";

/** Consulta um CEP no ViaCEP e devolve logradouro, bairro, cidade e UF. */
export async function buscarCep(cep) {
  const digitos = String(cep ?? "").replace(/\D/g, "");

  if (digitos.length !== 8) {
    throw new Error("CEP inválido.");
  }

  const resposta = await fetch(`${VIA_CEP_URL}/${digitos}/json/`);
  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok || !dados || dados.erro) {
    const erro = new Error("CEP não encontrado.");
    erro.status = resposta.status;
    erro.dados = dados;
    throw erro;
  }

  return dados;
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
    bairro: endereco.bairro,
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
