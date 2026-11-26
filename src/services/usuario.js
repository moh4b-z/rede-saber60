import { requisicao } from "./requisicao.js";

const CAMINHO = "/usuarios";

export function listarUsuarios() {
  return requisicao(CAMINHO);
}

export function buscarUsuario(id) {
  return requisicao(`${CAMINHO}/${id}`);
}

export function criarUsuario(dados) {
  return requisicao(CAMINHO, { method: "POST", body: dados });
}

export function atualizarUsuario(id, dados) {
  return requisicao(`${CAMINHO}/${id}`, { method: "PUT", body: dados });
}

export function excluirUsuario(id) {
  return requisicao(`${CAMINHO}/${id}`, { method: "DELETE" });
}
