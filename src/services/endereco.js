import { requisicao } from "./requisicao.js";

const CAMINHO = "/enderecos";

export function listarEnderecos() {
  return requisicao(CAMINHO);
}

export function buscarEndereco(id) {
  return requisicao(`${CAMINHO}/${id}`);
}

export function criarEndereco(dados) {
  return requisicao(CAMINHO, { method: "POST", body: dados });
}

export function atualizarEndereco(id, dados) {
  return requisicao(`${CAMINHO}/${id}`, { method: "PUT", body: dados });
}

export function excluirEndereco(id) {
  return requisicao(`${CAMINHO}/${id}`, { method: "DELETE" });
}
