const CHAVE = "rede-saber-sessao";

function contaLimpa(sessao) {
  if (!sessao || typeof sessao !== "object") return null;
  const perfil = sessao.perfil === "instituicao" || sessao.perfil === "usuario" ? sessao.perfil : "";
  const id = String(sessao.id ?? "").trim();
  const nome = String(sessao.nome ?? "").trim();
  const email = String(sessao.email ?? "").trim();
  if (!perfil || !/^\d+$/.test(id) || Number(id) < 1 || !nome || !email.includes("@")) return null;
  return { perfil, id, nome, email };
}

export function lerSessao() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;
    const conta = contaLimpa(JSON.parse(bruto));
    if (!conta) {
      localStorage.removeItem(CHAVE);
      return null;
    }
    return conta;
  } catch {
    return null;
  }
}

export function guardarSessao(sessao) {
  const conta = contaLimpa(sessao);
  if (!conta) {
    throw new Error("Não foi possível guardar a conta neste navegador.");
  }
  const texto = JSON.stringify(conta);
  localStorage.setItem(CHAVE, texto);
  if (localStorage.getItem(CHAVE) !== texto) {
    throw new Error("Não foi possível guardar a conta neste navegador.");
  }
  return conta;
}

export function encerrarSessao() {
  localStorage.removeItem(CHAVE);
}

/** Avisa esta aba quando outra aba entra ou sai da conta. */
export function ouvirSessao(aoMudar) {
  function evento(mudanca) {
    if (mudanca.key !== CHAVE) return;
    aoMudar(lerSessao());
  }
  window.addEventListener("storage", evento);
  return () => window.removeEventListener("storage", evento);
}
