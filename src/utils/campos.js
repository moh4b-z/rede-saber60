export function apenasDigitos(valor, limite) {
  const digitos = String(valor ?? "").replace(/\D/g, "");
  return limite ? digitos.slice(0, limite) : digitos;
}

export function mascararCpf(valor) {
  const digitos = apenasDigitos(valor, 11);
  return digitos
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function cpfCompleto(valor) {
  return apenasDigitos(valor).length === 11;
}

export function dataCompleta(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor || "")) return false;
  const [ano, mes, dia] = valor.split("-").map(Number);
  const data = new Date(ano, mes - 1, dia);
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
}

function isoLocal(data) {
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${data.getFullYear()}-${mes}-${dia}`;
}

export function hojeIso() {
  return isoLocal(new Date());
}

export function dataAnosAtras(anos) {
  const data = new Date();
  data.setFullYear(data.getFullYear() - anos);
  return isoLocal(data);
}

function somarDiasIso(iso, dias) {
  const [ano, mes, dia] = iso.split("-").map(Number);
  const data = new Date(ano, mes - 1, dia);
  data.setDate(data.getDate() + dias);
  return isoLocal(data);
}

/** Datas de nascimento de quem já completou a idade mínima e ainda não passou da máxima. */
export function intervaloNascimento(idadeMinima, idadeMaxima) {
  return {
    min: somarDiasIso(dataAnosAtras(idadeMaxima + 1), 1),
    max: dataAnosAtras(idadeMinima),
  };
}

export function mascararTelefone(valor) {
  const digitos = apenasDigitos(valor, 11);
  const comDdd = digitos.replace(/(\d{2})(\d)/, "($1) $2");
  if (digitos.length <= 10) return comDdd.replace(/(\d{4})(\d)/, "$1-$2");
  return comDdd.replace(/(\d{5})(\d)/, "$1-$2");
}

export function telefoneCompleto(valor) {
  const quantidade = apenasDigitos(valor).length;
  return quantidade === 10 || quantidade === 11;
}

export function mascararCep(valor) {
  return apenasDigitos(valor, 8).replace(/(\d{5})(\d)/, "$1-$2");
}

export function cepCompleto(valor) {
  return apenasDigitos(valor).length === 8;
}

export function idadeEmAnos(valor) {
  if (!dataCompleta(valor)) return null;
  const [ano, mes, dia] = valor.split("-").map(Number);
  const hoje = new Date();
  let idade = hoje.getFullYear() - ano;
  const aniversario = new Date(hoje.getFullYear(), mes - 1, dia);
  if (hoje < aniversario) idade -= 1;
  return idade;
}

const NOMES_UF = {
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapá",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Pará",
  PB: "Paraíba",
  PR: "Paraná",
  PE: "Pernambuco",
  PI: "Piauí",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondônia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "São Paulo",
  SE: "Sergipe",
  TO: "Tocantins",
};

const ESTADOS_PARTICIPANTES = new Set([
  "Alagoas",
  "Paraíba",
  "Pernambuco",
  "Piauí",
  "Rio Grande do Sul",
  "Sergipe",
]);

export function nomeDoEstado(uf) {
  return NOMES_UF[String(uf || "").toUpperCase()] || "";
}

export function estadoParticipante(nome) {
  return ESTADOS_PARTICIPANTES.has(nome);
}

export function estadoPorUf(uf) {
  const nome = nomeDoEstado(uf);
  return estadoParticipante(nome) ? nome : "";
}

export function valorDoCampo(name, value, type, checked) {
  if (type === "checkbox") return checked;
  if (name.startsWith("cpf")) return mascararCpf(value);
  if (name === "telefone") return mascararTelefone(value);
  if (name === "cep") return mascararCep(value);
  return value;
}
