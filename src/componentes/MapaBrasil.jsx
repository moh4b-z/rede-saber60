import brasil from "../assets/mapa/brasil.svg";
import piaui from "../assets/mapa/piaui.svg";
import paraiba from "../assets/mapa/paraiba.svg";
import pernambuco from "../assets/mapa/pernambuco.svg";
import alagoas from "../assets/mapa/alagoas.svg";
import sergipe from "../assets/mapa/sergipe.svg";
import rioGrandeDoSul from "../assets/mapa/rio-grande-do-sul.svg";

const indicadores = [
  { src: piaui, nome: "Piauí", classe: "rotulo-piaui" },
  { src: paraiba, nome: "Paraíba", classe: "rotulo-paraiba" },
  { src: pernambuco, nome: "Pernambuco", classe: "rotulo-pernambuco" },
  { src: alagoas, nome: "Alagoas", classe: "rotulo-alagoas" },
  { src: sergipe, nome: "Sergipe", classe: "rotulo-sergipe" },
  { src: rioGrandeDoSul, nome: "Rio Grande do Sul", classe: "rotulo-rs" },
];

export default function MapaBrasil() {
  return (
    <div className="mapa">
      <img src={brasil} width={390} height={410} alt="" />
      {indicadores.map((indicador) => (
        <img
          key={indicador.nome}
          className="mapa-indicador"
          src={indicador.src}
          width={620}
          height={414}
          alt=""
        />
      ))}
      {indicadores.map((indicador) => (
        <span key={indicador.classe} className={`mapa-rotulo ${indicador.classe}`}>
          {indicador.nome}
        </span>
      ))}
    </div>
  );
}
