import Painel from "../componentes/Painel.jsx";

const perfis = [
  {
    id: "idoso",
    marca: "60+",
    titulo: "Pessoa idosa",
    texto: "Sou cuidador(a) ou responsável por uma pessoa idosa.",
    classe: "perfil-idoso",
  },
  {
    id: "crianca",
    marca: "7–12",
    titulo: "Criança",
    texto: "Sou responsável legal por uma criança.",
    classe: "perfil-crianca",
  },
  {
    id: "instituicao",
    marca: "Local",
    titulo: "Instituição",
    texto: "Represento um espaço de encontro entre gerações.",
    classe: "perfil-instituicao",
  },
];

export default function EscolhaCadastro({ onEscolher, onEntrar }) {
  return (
    <div className="grade">
      <Painel />
      <section className="cartao cartao-escolha">
        <p className="sobretitulo">Vamos começar</p>
        <h2>Quem você quer cadastrar?</h2>
        <p className="intro">
          Escolha um perfil. Depois, informe seus dados e os
          <br />
          da pessoa ou instituição que você representa.
        </p>
        <div className="perfis">
          {perfis.map((perfil) => (
            <button
              key={perfil.id}
              type="button"
              className={`perfil ${perfil.classe}`}
              onClick={() => onEscolher(perfil.id)}
            >
              <span className={`perfil-marca perfil-marca-${perfil.id}`}>{perfil.marca}</span>
              <span className="perfil-titulo">{perfil.titulo}</span>
              <span className="perfil-texto">{perfil.texto}</span>
              <span className="perfil-acao">Continuar →</span>
            </button>
          ))}
        </div>
        <aside className="orientacao">
          <p>O cadastro é feito por um responsável.</p>
          <p>Informe seu vínculo com a pessoa ou instituição cadastrada.</p>
        </aside>
        <button type="button" className="ja-conta" onClick={onEntrar}>
          Já faz parte da rede? Entre na sua conta
        </button>
      </section>
    </div>
  );
}
