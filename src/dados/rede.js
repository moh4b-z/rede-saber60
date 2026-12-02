const ESTADOS = [
  ["Alagoas", "AL", "Maceió"],
  ["Paraíba", "PB", "João Pessoa"],
  ["Pernambuco", "PE", "Recife"],
  ["Piauí", "PI", "Teresina"],
  ["Rio Grande do Sul", "RS", "Porto Alegre"],
  ["Sergipe", "SE", "Aracaju"],
];

export const REDE = ESTADOS.map(([nome, sigla, cidade]) => {
  const lugar = `${cidade} • ${sigla}`;
  const casa = `Casa de Convivência ${sigla}`;
  const centro = `Centro Aprender ${sigla}`;

  return {
    id: sigla.toLowerCase(),
    nome,
    sigla,
    instituicoes: [
      { nome: casa, lugar, detalhe: "Encontros entre idosos e crianças" },
      { nome: centro, lugar, detalhe: "Saberes de idosos para crianças" },
    ],
    idosos: [
      { nome: `ID-${sigla}-001  ·  72 anos`, lugar, detalhe: `Vínculo: ${casa}` },
      { nome: `ID-${sigla}-002  ·  68 anos`, lugar, detalhe: `Vínculo: ${centro}` },
    ],
    criancas: [
      { nome: `CR-${sigla}-001  ·  8 anos`, lugar, detalhe: `Vínculo: ${casa}` },
      { nome: `CR-${sigla}-002  ·  10 anos`, lugar, detalhe: `Vínculo: ${centro}` },
    ],
  };
});
