import { requisicao } from "./requisicao.js";

const CAMINHO = "/encontros";

export function listarEncontros() {
  return requisicao(CAMINHO);
}

export function buscarEncontro(id) {
  return requisicao(`${CAMINHO}/${id}`);
}

export function criarEncontro(dados) {
  return requisicao(CAMINHO, { method: "POST", body: dados });
}

export function atualizarEncontro(id, dados) {
  return requisicao(`${CAMINHO}/${id}`, { method: "PUT", body: dados });
}

export function excluirEncontro(id) {
  return requisicao(`${CAMINHO}/${id}`, { method: "DELETE" });
}
