import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { encerrarSessao, guardarSessao, lerSessao, ouvirSessao } from "../services/sessao.js";

const Contexto = createContext(null);

export function SessaoProvider({ children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [sessao, setSessao] = useState(lerSessao);
  const saindo = useRef(false);

  useEffect(() => {
    return ouvirSessao((conta) => {
      if (!conta) saindo.current = true;
      setSessao(conta);
      if (!conta && window.location.pathname.startsWith("/conta")) navigate("/", { replace: true });
    });
  }, [navigate]);

  useEffect(() => {
    if (!pathname.startsWith("/conta")) saindo.current = false;
  }, [pathname]);

  function entrar(conta) {
    const guardada = guardarSessao(conta);
    setSessao(guardada);
    navigate("/conta");
    return guardada;
  }

  function atualizarConta(conta) {
    setSessao(guardarSessao(conta));
  }

  function sair() {
    saindo.current = true;
    encerrarSessao();
    setSessao(null);
    navigate("/", { replace: true });
  }

  return <Contexto.Provider value={{ sessao, saindo, entrar, atualizarConta, sair }}>{children}</Contexto.Provider>;
}

export function useSessao() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("A sessão só existe dentro do roteador.");
  return contexto;
}
