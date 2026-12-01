import { useEffect, useState } from "react";
import Cabecalho from "./componentes/Cabecalho.jsx";
import Rodape from "./componentes/Rodape.jsx";
import EscolhaCadastro from "./pages/EscolhaCadastro.jsx";
import CadastroIdoso from "./pages/CadastroIdoso.jsx";
import CadastroInstituicao from "./pages/CadastroInstituicao.jsx";
import ConectarCrianca from "./pages/ConectarCrianca.jsx";
import ExplorarRede from "./pages/ExplorarRede.jsx";
import SobreNos from "./pages/SobreNos.jsx";
import Login from "./pages/Login.jsx";
import AreaLogada from "./pages/AreaLogada.jsx";
import { encerrarSessao, guardarSessao, lerSessao } from "./services/sessao.js";
import "./App.css";

export default function App() {
  const contaInicial = lerSessao();
  const [tela, setTela] = useState(contaInicial ? "area" : "escolha");
  const [sessao, setSessao] = useState(contaInicial);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tela]);

  function entrarNaConta(conta) {
    guardarSessao(conta);
    setSessao(conta);
    setTela("area");
  }

  function sair() {
    encerrarSessao();
    setSessao(null);
    setTela("escolha");
  }

  return (
    <div className="pagina">
      <Cabecalho
        variante={tela === "rede" ? "rede" : "conta"}
        sessao={sessao}
        onSobre={() => setTela("sobre")}
        onExplorar={() => setTela("rede")}
        onAcao={() => {
          if (sessao) sair();
          else if (tela === "rede") setTela("escolha");
          else setTela("login");
        }}
      />
      <main className="miolo">
        {tela === "rede" && <ExplorarRede />}
        {tela === "sobre" && <SobreNos onParticipar={() => setTela("escolha")} />}
        {tela === "login" && (
          <Login onEntrar={entrarNaConta} onCadastrar={() => setTela("escolha")} />
        )}
        {tela === "area" && sessao && (
          <AreaLogada sessao={sessao} onExplorar={() => setTela("rede")} />
        )}
        {tela === "idoso" && (
          <CadastroIdoso onVoltar={() => setTela("escolha")} onConcluir={entrarNaConta} />
        )}
        {tela === "instituicao" && (
          <CadastroInstituicao onVoltar={() => setTela("escolha")} onConcluir={entrarNaConta} />
        )}
        {tela === "crianca" && (
          <ConectarCrianca onVoltar={() => setTela("escolha")} onConcluir={entrarNaConta} />
        )}
        {tela === "escolha" && (
          <EscolhaCadastro onEscolher={setTela} onEntrar={() => setTela("login")} />
        )}
      </main>
      <Rodape />
    </div>
  );
}
