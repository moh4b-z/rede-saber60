const CHAVE = "rede-saber-sessao";

export function lerSessao() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

export function guardarSessao(sessao) {
  localStorage.setItem(CHAVE, JSON.stringify(sessao));
}

export function encerrarSessao() {
  localStorage.removeItem(CHAVE);
}
