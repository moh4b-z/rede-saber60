import MapaBrasil from "./MapaBrasil.jsx";

export default function Painel({ chamada }) {
  return (
    <section className="painel">
      <p className="selo">Feita de conexões</p>
      <h1>
        O saber conecta.
        <br />
        O Brasil inspira.
      </h1>
      <p className="painel-texto">
        Faça parte de uma rede de pessoas que
        <br />
        compartilham conhecimento e crescem juntas.
      </p>
      <MapaBrasil />
      <p className="painel-destaque">6 estados. Infinitas conexões.</p>
      <p className="painel-apoio">Conhecimento que aproxima o nosso país.</p>
      {chamada}
    </section>
  );
}
