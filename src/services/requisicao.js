import { API_URL } from "./api.js";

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
