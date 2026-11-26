import { requisicao } from "./requisicao.js";

const CAMINHO = "/tipos-usuario";

export function listarTiposUsuario() {
  return requisicao(CAMINHO);
}

export function buscarTipoUsuario(id) {
  return requisicao(`${CAMINHO}/${id}`);
}

export function criarTipoUsuario(dados) {
  return requisicao(CAMINHO, { method: "POST", body: dados });
}

export function atualizarTipoUsuario(id, dados) {
  return requisicao(`${CAMINHO}/${id}`, { method: "PUT", body: dados });
}

export function excluirTipoUsuario(id) {
  return requisicao(`${CAMINHO}/${id}`, { method: "DELETE" });
}
