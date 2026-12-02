import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Cabecalho from "./componentes/Cabecalho.jsx";
import Rodape from "./componentes/Rodape.jsx";
import { SessaoProvider, useSessao } from "./contexto/Sessao.jsx";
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
import ConectarInstituicao from "./pages/ConectarInstituicao.jsx";
import "./App.css";

function Rolagem() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Privada({ children }) {
  const { sessao, saindo } = useSessao();
  if (!sessao) {
    if (saindo.current) return null;
    return <Navigate to="/entrar" replace />;
  }
  return children;
}

function Inicio() {
  const { sessao } = useSessao();
  const navigate = useNavigate();
  if (sessao) return <Navigate to="/conta" replace />;
  return <EscolhaCadastro onEscolher={(id) => navigate(`/cadastro/${id}`)} onEntrar={() => navigate("/entrar")} />;
}

function PaginaCadastro() {
  const navigate = useNavigate();
  return <EscolhaCadastro onEscolher={(id) => navigate(`/cadastro/${id}`)} onEntrar={() => navigate("/entrar")} />;
}

function PaginaIdoso() {
  const navigate = useNavigate();
  const { entrar } = useSessao();
  return <CadastroIdoso onVoltar={() => navigate("/cadastro")} onConcluir={entrar} />;
}

function PaginaCrianca() {
  const navigate = useNavigate();
  const { entrar } = useSessao();
  return <ConectarCrianca onVoltar={() => navigate("/cadastro")} onConcluir={entrar} />;
}

function PaginaInstituicao() {
  const navigate = useNavigate();
  const { entrar } = useSessao();
  return <CadastroInstituicao onVoltar={() => navigate("/cadastro")} onConcluir={entrar} />;
}

function PaginaLogin() {
  const navigate = useNavigate();
  const { entrar } = useSessao();
  return <Login onEntrar={entrar} onCadastrar={() => navigate("/cadastro")} />;
}

function PaginaSobre() {
  const navigate = useNavigate();
  return <SobreNos onParticipar={() => navigate("/cadastro")} />;
}

function PaginaContaDados() {
  const navigate = useNavigate();
  const { sessao, atualizarConta, sair } = useSessao();
  return <Conta sessao={sessao} onVoltar={() => navigate("/conta")} onAtualizar={atualizarConta} onSair={sair} />;
}

function PaginaEncontros() {
  const navigate = useNavigate();
  const { sessao } = useSessao();
  return <Encontros sessao={sessao} onVoltar={() => navigate("/conta")} />;
}

function Moldura() {
  return (
    <div className="pagina">
      <Rolagem />
      <Cabecalho />
      <main className="miolo">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/cadastro" element={<PaginaCadastro />} />
          <Route path="/cadastro/idoso" element={<PaginaIdoso />} />
          <Route path="/cadastro/crianca" element={<PaginaCrianca />} />
          <Route path="/cadastro/instituicao" element={<PaginaInstituicao />} />
          <Route path="/entrar" element={<PaginaLogin />} />
          <Route path="/sobre" element={<PaginaSobre />} />
          <Route path="/rede" element={<ExplorarRede />} />
          <Route path="/conta" element={<Privada><AreaLogada /></Privada>} />
          <Route path="/conta/dados" element={<Privada><PaginaContaDados /></Privada>} />
          <Route path="/conta/encontros" element={<Privada><PaginaEncontros /></Privada>} />
          <Route path="/conta/instituicao" element={<Privada><ConectarInstituicao /></Privada>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Rodape />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SessaoProvider>
        <Moldura />
      </SessaoProvider>
    </BrowserRouter>
  );
}
