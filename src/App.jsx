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
import Encontros from "./pages/Encontros.jsx";
import Conta from "./pages/Conta.jsx";
import { encerrarSessao, guardarSessao, lerSessao, ouvirSessao } from "./services/sessao.js";
import "./App.css";

export default function App() {
  const contaInicial = lerSessao();
  const [tela, setTela] = useState(contaInicial ? "area" : "escolha");
  const [sessao, setSessao] = useState(contaInicial);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tela]);

  useEffect(() => {
    return ouvirSessao((conta) => {
      setSessao(conta);
      if (!conta) {
        setTela((atual) => (atual === "area" || atual === "encontros" || atual === "conta" ? "escolha" : atual));
      }
    });
  }, []);

  function entrarNaConta(conta) {
    const guardada = guardarSessao(conta);
    setSessao(guardada);
    setTela("area");
  }

  function atualizarConta(conta) {
    setSessao(guardarSessao(conta));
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
          <AreaLogada
            sessao={sessao}
            onExplorar={() => setTela("rede")}
            onEncontros={() => setTela("encontros")}
            onConta={() => setTela("conta")}
            onSair={sair}
          />
        )}
        {tela === "conta" && sessao && (
          <Conta sessao={sessao} onVoltar={() => setTela("area")} onAtualizar={atualizarConta} onSair={sair} />
        )}
        {tela === "encontros" && sessao && (
          <Encontros sessao={sessao} onVoltar={() => setTela("area")} />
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
