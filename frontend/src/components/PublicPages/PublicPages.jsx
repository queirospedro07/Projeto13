import { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LuArrowLeft as ArrowLeft } from 'react-icons/lu';
import { BotaoPreferenciasCookies } from '../CookieConsent';
import './PublicPages.css';

export function LigacoesPublicas() {
  return (
    <nav className="public-links" aria-label="Ajuda e políticas">
      <NavLink to="/ajuda">Ajuda e suporte</NavLink>
      <NavLink to="/termos">Termos de utilização</NavLink>
      <NavLink to="/privacidade">Privacidade</NavLink>
      <BotaoPreferenciasCookies>Cookies</BotaoPreferenciasCookies>
    </nav>
  );
}

export function EstruturaAcesso({ titulo, children }) {
  return (
    <div className="public-auth">
      <div className="public-auth__content">
        <header className="public-auth__heading">
          <h1>{titulo}</h1>
        </header>
        {children}
        <LigacoesPublicas />
      </div>
    </div>
  );
}

export function DocumentoPublico({ titulo, descricao, seccoes, children }) {
  const { hash } = useLocation();

  useEffect(() => {
    const id = hash.slice(1);
    if (seccoes.some(([seccao]) => seccao === id)) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    }
  }, [hash, seccoes]);

  return (
    <div className="public-document">
      <header className="public-document__heading">
        <Link className="public-document__back" to="/">
          <ArrowLeft aria-hidden="true" /> Página inicial
        </Link>
        <h1>{titulo}</h1>
        <p>{descricao}</p>
      </header>
      <div className="public-document__layout">
        <nav className="public-document__index" aria-label="Nesta página">
          <p>Nesta página</p>
          <ul>
            {seccoes.map(([id, nome]) => (
              <li key={id}><a href={`#${id}`}>{nome}</a></li>
            ))}
          </ul>
        </nav>
        <article className="public-document__article" aria-label={titulo} data-skip-scroll-reveal>
          {children}
        </article>
      </div>
      <LigacoesPublicas />
    </div>
  );
}
