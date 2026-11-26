import { requisicao } from "./requisicao.js";

const CAMINHO = "/instituicoes";

export function listarInstituicoes() {
  return requisicao(CAMINHO);
}

export function buscarInstituicao(id) {
  return requisicao(`${CAMINHO}/${id}`);
}

export function criarInstituicao(dados) {
  return requisicao(CAMINHO, { method: "POST", body: dados });
}

export function atualizarInstituicao(id, dados) {
  return requisicao(`${CAMINHO}/${id}`, { method: "PUT", body: dados });
}

export function excluirInstituicao(id) {
  return requisicao(`${CAMINHO}/${id}`, { method: "DELETE" });
}
