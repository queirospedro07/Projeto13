import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuCookie as Cookie, LuX as X } from 'react-icons/lu';
import './CookieConsent.css';

const chaveConsentimento = 'nexo_cookie_consent';
const eventoPreferencias = 'nexo:preferencias-cookies';

export function BotaoPreferenciasCookies({ children, className }) {
  return (
    <button
      type="button"
      className={className}
      onClick={(evento) => window.dispatchEvent(new CustomEvent(eventoPreferencias, { detail: evento.currentTarget }))}
    >
      {children}
    </button>
  );
}

export function ConsentimentoCookies() {
  const [visivel, definirVisivel] = useState(false);
  const [personalizar, definirPersonalizar] = useState(false);
  const [metricas, definirMetricas] = useState(false);
  const botaoFechar = useRef(null);
  const botaoOrigem = useRef(null);

  useEffect(() => {
    let temporizador;

    function abrirPreferencias(evento) {
      window.clearTimeout(temporizador);
      try {
        const guardado = localStorage.getItem(chaveConsentimento);
        definirMetricas(guardado === 'accepted' || JSON.parse(guardado)?.analytics === true);
      } catch {
        definirMetricas(false);
      }
      botaoOrigem.current = evento.detail;
      definirPersonalizar(true);
      definirVisivel(true);
      botaoFechar.current?.focus();
    }

    temporizador = window.setTimeout(() => {
      try {
        if (!localStorage.getItem(chaveConsentimento)) definirVisivel(true);
      } catch {
        definirVisivel(true);
      }
    }, 1200);
    window.addEventListener(eventoPreferencias, abrirPreferencias);
    return () => {
      window.clearTimeout(temporizador);
      window.removeEventListener(eventoPreferencias, abrirPreferencias);
    };
  }, []);

  useEffect(() => {
    if (visivel && botaoOrigem.current) botaoFechar.current?.focus();
  }, [visivel]);

  function fechar() {
    definirVisivel(false);
    definirPersonalizar(false);
    botaoOrigem.current?.focus();
    botaoOrigem.current = null;
  }

  function guardar(analytics, functional) {
    try {
      localStorage.setItem(chaveConsentimento, JSON.stringify({
        essential: true,
        analytics,
        functional,
        date: new Date().toISOString(),
      }));
    } catch {
    }
    fechar();
  }

  if (!visivel) return null;

  return (
    <section className="cookie-notice" aria-labelledby="cookie-notice-title" data-skip-scroll-reveal
      onKeyDown={(evento) => { if (evento.key === 'Escape') fechar(); }}>
      <header className="cookie-notice__header">
        <Cookie aria-hidden="true" />
        <h2 id="cookie-notice-title">{personalizar ? 'Preferências de cookies' : 'Privacidade e cookies'}</h2>
        <button ref={botaoFechar} type="button" onClick={fechar} className="cookie-notice__close" aria-label="Fechar aviso de cookies">
          <X aria-hidden="true" />
        </button>
      </header>
      <p>Usamos cookies essenciais para manter a sessão. Podes escolher se queres permitir métricas anónimas. <Link to="/privacidade">Política de privacidade</Link>.</p>
      {personalizar && (
        <div className="cookie-notice__settings">
          <div><strong>Essenciais</strong><span>Sempre ativos</span></div>
          <label><strong>Métricas anónimas</strong><input type="checkbox" checked={metricas} onChange={(evento) => definirMetricas(evento.target.checked)} /></label>
        </div>
      )}
      <div className="cookie-notice__actions">
        {personalizar ? (
          <>
            <button type="button" onClick={() => guardar(metricas, false)}>Guardar preferências</button>
            <button type="button" onClick={() => definirPersonalizar(false)}>Voltar</button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => guardar(true, true)}>Aceitar todos</button>
            <button type="button" onClick={() => guardar(false, false)}>Apenas essenciais</button>
            <button type="button" onClick={() => definirPersonalizar(true)} className="cookie-notice__custom">Personalizar</button>
          </>
        )}
      </div>
    </section>
  );
}

export default ConsentimentoCookies;
