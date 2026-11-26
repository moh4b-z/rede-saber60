import { requisicao } from "./requisicao.js";

const CAMINHO = "/encontros-cuidadores";

export function listarEncontrosCuidadores() {
  return requisicao(CAMINHO);
}

export function buscarEncontroCuidador(id) {
  return requisicao(`${CAMINHO}/${id}`);
}

export function criarEncontroCuidador(dados) {
  return requisicao(CAMINHO, { method: "POST", body: dados });
}

export function atualizarEncontroCuidador(id, dados) {
  return requisicao(`${CAMINHO}/${id}`, { method: "PUT", body: dados });
}

export function excluirEncontroCuidador(id) {
  return requisicao(`${CAMINHO}/${id}`, { method: "DELETE" });
}
