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
