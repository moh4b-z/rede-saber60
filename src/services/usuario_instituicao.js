import { requisicao } from "./requisicao.js";

const CAMINHO = "/usuarios-instituicoes";

export function listarUsuariosInstituicoes() {
  return requisicao(CAMINHO);
}

export function buscarUsuarioInstituicao(id) {
  return requisicao(`${CAMINHO}/${id}`);
}

export function criarUsuarioInstituicao(dados) {
  return requisicao(CAMINHO, { method: "POST", body: dados });
}

export function atualizarUsuarioInstituicao(id, dados) {
  return requisicao(`${CAMINHO}/${id}`, { method: "PUT", body: dados });
}

export function excluirUsuarioInstituicao(id) {
  return requisicao(`${CAMINHO}/${id}`, { method: "DELETE" });
}
