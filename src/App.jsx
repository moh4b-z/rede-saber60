import { useEffect, useState } from "react";
import Cabecalho from "./componentes/Cabecalho.jsx";
import Rodape from "./componentes/Rodape.jsx";
import EscolhaCadastro from "./paginas/EscolhaCadastro.jsx";
import CadastroIdoso from "./paginas/CadastroIdoso.jsx";
import CadastroInstituicao from "./paginas/CadastroInstituicao.jsx";
import ConectarCrianca from "./paginas/ConectarCrianca.jsx";
import ExplorarRede from "./paginas/ExplorarRede.jsx";
import SobreNos from "./paginas/SobreNos.jsx";
import "./App.css";

export default function App() {
  const [tela, setTela] = useState("escolha");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tela]);

  return (
    <div className="pagina">
      <Cabecalho
        variante={tela === "rede" ? "rede" : "conta"}
        onSobre={() => setTela("sobre")}
        onExplorar={() => setTela("rede")}
        onAcao={tela === "rede" ? () => setTela("escolha") : undefined}
      />
      <main className="miolo">
        {tela === "rede" && <ExplorarRede />}
        {tela === "sobre" && <SobreNos onParticipar={() => setTela("escolha")} />}
        {tela === "idoso" && <CadastroIdoso onVoltar={() => setTela("escolha")} />}
        {tela === "instituicao" && (
          <CadastroInstituicao onVoltar={() => setTela("escolha")} />
        )}
        {tela === "crianca" && <ConectarCrianca onVoltar={() => setTela("escolha")} />}
        {tela === "escolha" && <EscolhaCadastro onEscolher={setTela} />}
      </main>
      <Rodape />
    </div>
  );
}
