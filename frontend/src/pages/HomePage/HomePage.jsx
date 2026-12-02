import './HomePage.css';
import { desenharGradiente } from './gradientReveal';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LuArrowRight as ArrowRight,
  LuArrowLeft as ArrowLeft,
  LuArrowUp as ArrowUp,
  LuAward as Award,
  LuBookOpen as BookOpen,
  LuMaximize2 as Maximize,
  LuPlay as Play,
  LuPause as Pause,
  LuPlus as Plus,
  LuUsers as Users,
  LuX as Close,
} from 'react-icons/lu';
import { useAutenticacao } from '../../contexts/AuthContext';
import { SEO } from '../../components/SEO';
import Rodape from '../../components/Footer';

const funcionalidades = [
  {
    titulo: 'Cursos práticos',
    icon: BookOpen,
    descricao: 'Segue as aulas ao teu ritmo e põe em prática o que aprendeste em exercícios e projetos.',
    caminho: '/explorar',
  },
  {
    titulo: 'Salas de estudo',
    icon: Users,
    descricao: 'Tira dúvidas, mostra o teu trabalho e estuda com outros alunos e formadores.',
    caminho: '/comunidade',
  },
  {
    titulo: 'Certificados digitais',
    icon: Award,
    descricao: 'Conclui um curso elegível e descarrega o teu certificado em PDF.',
    caminho: '#certificacao',
  },
];

const perguntas = [
  {
    id: 'conta-gratuita',
    pergunta: 'Criar conta é gratuito?',
    resposta: 'Sim. A conta gratuita dá-te acesso aos cursos abertos e à comunidade. Consulta o catálogo para veres as condições de cada curso.',
  },
  {
    id: 'certificacao',
    pergunta: 'Como funciona a certificação?',
    resposta: 'Nos cursos elegíveis, o certificado fica disponível na tua conta depois de concluíres as aulas e passares nas avaliações e projetos exigidos.',
  },
  {
    id: 'candidatura-formador',
    pergunta: 'Posso tornar-me formador?',
    resposta: 'Sim. Envia a tua candidatura através da plataforma. Depois de aprovada, ficas com acesso ao estúdio para criar e gerir cursos.',
  },
];

const capturas = [
  {
    nome: 'Catálogo de cursos',
    imagem: '/images/landing/catalogo.webp',
    alt: 'Catálogo com pesquisa, filtros e fotografias de capa de três cursos: HTML e CSS, JavaScript e Python.',
    descricao: 'Pesquisa por tema e filtra por formato ou preço.',
  },
  {
    nome: 'Página do curso',
    imagem: '/images/landing/curso.webp',
    alt: 'Página do curso de HTML e CSS com fotografia de capa, descrição, carga letiva e inscrição.',
    descricao: 'Consulta o nível, a duração e a apresentação do formador antes de te inscreveres.',
  },
  {
    nome: 'Programa do curso',
    imagem: '/images/landing/programa.webp',
    alt: 'Programa do curso de HTML e CSS, com três módulos e o primeiro módulo aberto.',
    descricao: 'Vê como se organizam os módulos e as aulas de cada curso.',
  },
  {
    nome: 'Sala de estudo',
    imagem: '/images/landing/comunidade.webp',
    alt: 'Sala de estudo do NEXO com canais, conversa e lista de membros.',
    descricao: 'Esclarece dúvidas por mensagem ou junta-te a uma sala de voz.',
  },
  {
    nome: 'Certificado digital',
    imagem: '/images/landing/certificado.webp',
    alt: 'Vista de exemplo de um certificado na interface do NEXO.',
    descricao: 'Descarrega o certificado dos cursos elegíveis que concluíres.',
  },
];

const limitarProgresso = (valor) => Math.max(0, Math.min(1, valor)).toFixed(3);
const passosGaleria = capturas.length + 1;
const recortesMarca = [
  [0, 24],
  [24, 50],
  [50, 78],
  [78, 100],
];

function VoltarAoTopo() {
  const [visivel, definirVisivel] = useState(false);

  useEffect(() => {
    function atualizar() {
      definirVisivel(window.scrollY > 520);
    }
    atualizar();
    window.addEventListener('scroll', atualizar, { passive: true });
    return () => window.removeEventListener('scroll', atualizar);
  }, []);

  function voltar() {
    document.getElementById('landing-title')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  return (
    <button className="landing-back-top" type="button" hidden={!visivel} aria-label="Voltar ao topo" onClick={voltar}>
      <ArrowUp aria-hidden="true" />
    </button>
  );
}

function useSecaoAnimada(atualizarSecao) {
  const secaoRef = useRef(null);
  useEffect(() => {
    const secao = secaoRef.current;
    const movimento = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let frame = 0;

    function atualizar() {
      frame = 0;
      if (!movimento.matches) return;
      atualizarSecao(secao, secao.getBoundingClientRect(), window.innerHeight);
    }

    function agendar() {
      if (!frame && movimento.matches) frame = requestAnimationFrame(atualizar);
    }

    atualizar();
    const observador = new ResizeObserver(agendar);
    observador.observe(secao.parentElement);
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    movimento.addEventListener('change', agendar);
    return () => {
      cancelAnimationFrame(frame);
      observador.disconnect();
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
      movimento.removeEventListener('change', agendar);
    };
  }, [atualizarSecao]);
  return secaoRef;
}

function atualizarHorizonte(secao, { top, bottom }, altura) {
  secao.style.setProperty('--horizon-entry', limitarProgresso((altura * 0.92 - top) / (altura * 0.7)));
  secao.style.setProperty('--horizon-exit', limitarProgresso((altura * 0.78 - bottom) / (altura * 0.64)));
}

function atualizarAbertura(secao, { top, height }) {
  const palco = secao.lastElementChild;
  const cena = palco.getBoundingClientRect();
  const percurso = height - cena.height;
  if (percurso <= 0) return;

  const progresso = Math.max(0, Math.min(1, (cena.top - top) / percurso));
  const mensagem = Math.min((progresso - 0.38) / 0.13, (0.65 - progresso) / 0.10);
  desenharGradiente(palco.querySelector('canvas'), palco, progresso);
  secao.style.setProperty('--landing-reveal-message', limitarProgresso(mensagem));
  secao.style.setProperty('--landing-intro-exit', limitarProgresso((progresso - 0.035) / 0.11));
  secao.style.setProperty('--landing-actions-exit', limitarProgresso((progresso - 0.12) / 0.15));
}

function Abertura({ caminhoPrincipal, utilizador }) {
  const secaoRef = useSecaoAnimada(atualizarAbertura);
  const [mostrarEntrada] = useState(() => !window.location.hash && window.scrollY < 36);

  return (
    <section ref={secaoRef} className="landing-hero" aria-labelledby="landing-title" data-entry={mostrarEntrada || undefined} data-skip-scroll-reveal>
      <div className="landing-wrap landing-hero__content">
        <div className="landing-hero__intro">
          <div className="landing-hero__wordmark" role="img" aria-label="NEXO">
            {recortesMarca.map(([inicio, fim], indice) => (
              <span key={inicio} className="landing-hero__letter" aria-hidden="true" style={{
                '--wordmark-start': inicio,
                '--wordmark-span': fim - inicio,
                '--wordmark-letter': indice,
              }}>
                <span className="landing-hero__letter-art">
                  <img src="/nexo_wordmark.svg" width="528" height="114" alt="" draggable={false} />
                </span>
              </span>
            ))}
          </div>
          <h1 id="landing-title" tabIndex={-1}>Aprende ao teu ritmo.</h1>
          <p>Cursos práticos, aulas em vídeo e espaços para aprender em conjunto.</p>
        </div>
        <div className="landing-hero__actions">
          <div className="landing-actions">
            <Link className="landing-button landing-button--primary" to="/explorar">
              Explorar cursos <ArrowRight aria-hidden="true" />
            </Link>
            <Link className="landing-button landing-button--secondary" to={caminhoPrincipal}>
              {utilizador ? 'Ir para o meu painel' : 'Criar conta gratuita'}
            </Link>
          </div>
        </div>
      </div>
      <div className="landing-hero__stage">
        <div className="landing-hero__gradient" aria-hidden="true">
          <canvas />
        </div>
        <div className="landing-hero__scene">
          <h2>Da primeira aula ao teu próximo projeto.</h2>
          <p>Vê, experimenta e aplica o que aprendeste.</p>
        </div>
      </div>
    </section>
  );
}

function GaleriaPlataforma() {
  const [{ ativa }, definirGaleria] = useState({ ativa: 0, passo: 0 });
  const dialogoRef = useRef(null);
  const captura = capturas[ativa];
  const atualizarGaleria = useCallback((secao, { top, height }, altura) => {
    const palco = secao.firstElementChild.getBoundingClientRect();
    const percurso = height - palco.height;
    if (percurso <= 0) return;

    const fimDaAbertura = secao.previousElementSibling.getBoundingClientRect().bottom;
    const entrada = Math.max(0, Math.min(1, (altura * 1.3 - fimDaAbertura) / (altura * 0.3)));
    secao.style.setProperty('--landing-gallery-entry', (entrada * entrada * (3 - 2 * entrada)).toFixed(3));

    const progresso = ((palco.top - top) / percurso) * passosGaleria;
    definirGaleria((anterior) => {
      const passo = Math.max(0, Math.min(capturas.length - 1,
        Math.floor(progresso + (progresso < anterior.passo ? 0.1 : -0.1))));
      if (passo === anterior.passo) return anterior;
      return { passo, ativa: passo };
    });
  }, []);
  const secaoRef = useSecaoAnimada(atualizarGaleria);

  function selecionar(indice) {
    if (indice < 0 || indice >= capturas.length) return;
    const secao = secaoRef.current;
    const palco = secao.firstElementChild;
    const { top, height } = secao.getBoundingClientRect();
    const percurso = height - palco.getBoundingClientRect().height;

    if (percurso > 0 && top <= 0 && top > -percurso) {
      window.scrollBy({ top: top + percurso * (indice + 0.5) / passosGaleria, behavior: 'instant' });
      definirGaleria({ ativa: indice, passo: indice });
      return;
    }
    definirGaleria((anterior) => ({ ...anterior, ativa: indice }));
  }

  return (
    <section ref={secaoRef} className="landing-gallery" id="plataforma" aria-labelledby="landing-gallery-title" data-skip-scroll-reveal>
      <div className="landing-gallery__stage">
        <div className="landing-wrap landing-section">
          <div className="landing-gallery__heading">
            <h2 id="landing-gallery-title">Conhece <span>a plataforma</span></h2>
            <p>Capturas do NEXO com dados de demonstração.</p>
          </div>
          <div className="landing-gallery__layout">
            <div className="landing-gallery__images">
              {capturas.map(({ imagem, alt }, indice) => (
                <img
                  className="landing-gallery__slide"
                  key={imagem}
                  src={imagem}
                  alt={alt}
                  data-offset={Math.max(-2, Math.min(2, indice - ativa))}
                  aria-hidden={indice !== ativa}
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
            <div className="landing-gallery__counter" aria-label={`Captura ${ativa + 1} de ${capturas.length}`}>
              <span className="landing-gallery__digit" aria-hidden="true">
                <span style={{ '--landing-gallery-index': ativa }}>
                  {capturas.map(({ imagem }, indice) => <span key={imagem}>{String(indice + 1).padStart(2, '0')}</span>)}
                </span>
              </span>
              <span className="landing-gallery__total" aria-hidden="true">/ {String(capturas.length).padStart(2, '0')}</span>
            </div>
            <div className="landing-gallery__caption">
              <div className="landing-gallery__description">
                {capturas.map(({ imagem, nome, descricao }, indice) => (
                  <div key={imagem} data-position={indice === ativa ? 'current' : indice < ativa ? 'previous' : 'next'} aria-hidden={indice !== ativa}>
                    <h3>{nome}</h3>
                    <p>{descricao}</p>
                  </div>
                ))}
              </div>
              <div className="landing-gallery__controls" aria-label="Navegação da galeria" role="group">
                <button type="button" onClick={() => selecionar(ativa - 1)} aria-disabled={ativa === 0} aria-label="Captura anterior"><ArrowLeft aria-hidden="true" /></button>
                <button type="button" onClick={() => selecionar(ativa + 1)} aria-disabled={ativa === capturas.length - 1} aria-label="Próxima captura"><ArrowRight aria-hidden="true" /></button>
                <button type="button" aria-haspopup="dialog" onClick={() => dialogoRef.current.showModal()}
                  aria-label={`Ampliar a captura de ${captura.nome}`}>
                  <Maximize aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <dialog ref={dialogoRef} className="landing-gallery__dialog" aria-labelledby="landing-gallery-dialog-title">
        <header>
          <h2 id="landing-gallery-dialog-title">{captura.nome}</h2>
          <button type="button" onClick={() => dialogoRef.current.close()} aria-label="Fechar captura ampliada">
            <Close aria-hidden="true" />
          </button>
        </header>
        <img src={captura.imagem} alt={captura.alt} loading="lazy" />
      </dialog>
    </section>
  );
}

function atualizarCartaoVideo(secao, limites, altura) {
  atualizarHorizonte(secao, limites, altura);
  const palco = secao.firstElementChild.getBoundingClientRect();
  const percurso = limites.height - palco.height;
  if (percurso <= 0) return;

  const progresso = (palco.top - limites.top) / percurso;
  secao.style.setProperty('--landing-expansion', limitarProgresso(progresso / 0.78));
}

function VideoApresentacao() {
  const secaoRef = useSecaoAnimada(atualizarCartaoVideo);
  const videoRef = useRef(null);
  const [pedido, definirPedido] = useState(null);
  const [aReproduzir, definirReproducao] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const movimento = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let visivel = !('IntersectionObserver' in window);

    function atualizar() {
      if (visivel && (pedido ?? movimento.matches)) video.play().catch(() => {});
      else if (!video.paused) video.pause();
    }

    const observador = 'IntersectionObserver' in window ? new IntersectionObserver(([entrada]) => {
      visivel = entrada.isIntersecting;
      atualizar();
    }, { threshold: 0.15 }) : null;

    observador?.observe(video);
    movimento.addEventListener('change', atualizar);
    atualizar();
    return () => {
      observador?.disconnect();
      movimento.removeEventListener('change', atualizar);
    };
  }, [pedido]);

  return (
    <section ref={secaoRef} className="landing-film" id="apresentacao" aria-labelledby="landing-film-title" data-skip-scroll-reveal>
      <div className="landing-film__stage">
        <div className="landing-film__surface">
          <div className="landing-film__horizon" aria-hidden="true" />
          <div className="landing-wrap landing-film__content">
            <div className="landing-film__copy">
              <h2 id="landing-film-title">O NEXO em ação</h2>
              <p>Do catálogo à primeira aula, vê como funciona a plataforma.</p>
            </div>
            <div className="landing-film__player">
              <video
                ref={videoRef}
                muted
                loop
                playsInline
                preload="none"
                poster="/nexo-video-poster.webp"
                aria-label="Vídeo silencioso de apresentação do NEXO"
                onPlaying={() => definirReproducao(true)}
                onPause={() => definirReproducao(false)}
              >
                <source src="/nexo-loop.mp4" type="video/mp4" />
                <a href="/nexo-loop.mp4">Abrir o vídeo de apresentação</a>
              </video>
              <button className="landing-film__play" type="button" onClick={() => definirPedido(!aReproduzir)} aria-label={aReproduzir ? 'Pausar vídeo' : 'Reproduzir vídeo'}>
                {aReproduzir ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Plataforma() {
  return (
    <section className="landing-platform" id="vantagens" aria-labelledby="landing-platform-title" data-skip-scroll-reveal>
      <div className="landing-wrap landing-section landing-platform__content">
        <h2 id="landing-platform-title">O que encontras no NEXO</h2>
        <ul className="landing-platform__list">
          {funcionalidades.map(({ titulo, icon: Icon, descricao, caminho }) => (
            <li key={titulo}>
              <Link className="landing-platform__item" to={caminho}>
                <Icon className="landing-platform__icon" aria-hidden="true" />
                <div>
                  <h3>{titulo}</h3>
                  <p>{descricao}</p>
                </div>
                <ArrowRight className="landing-platform__arrow" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PerguntasFrequentes() {
  const { hash, key } = useLocation();
  const [aberta, definirAberta] = useState(null);

  useEffect(() => {
    const pergunta = perguntas.find(({ id }) => hash === `#${id}`);
    if (!pergunta) return undefined;
    definirAberta(pergunta.id);
    const frame = requestAnimationFrame(() => {
      document.getElementById(pergunta.id)?.scrollIntoView({ behavior: 'auto' });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);

  return (
    <section className="landing-faq" id="faq" aria-labelledby="landing-faq-title" data-skip-scroll-reveal>
      <div className="landing-wrap landing-section landing-faq__layout">
        <h2 id="landing-faq-title">Perguntas frequentes</h2>
        <div className="landing-faq__items">
          {perguntas.map(({ id, pergunta, resposta }) => {
            const expandida = aberta === id;
            return (
              <div className="landing-faq__row" key={id} id={id} data-open={expandida}>
                <h3 className="landing-faq__question">
                  <button
                    type="button"
                    id={`pergunta-${id}`}
                    aria-expanded={expandida}
                    aria-controls={`resposta-${id}`}
                    onClick={() => definirAberta(expandida ? null : id)}
                  >
                    {pergunta}<Plus aria-hidden="true" />
                  </button>
                </h3>
                <div className="landing-faq__answer" id={`resposta-${id}`} role="region" aria-labelledby={`pergunta-${id}`} inert={!expandida}>
                  <div className="landing-faq__answer-inner">
                    <p>{resposta}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <Link className="landing-text-link" to="/ajuda">Centro de ajuda <ArrowRight aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export const PaginaInicial = () => {
  const origemSite = import.meta.env.VITE_SITE_URL || window.location.origin;
  const { user: utilizador } = useAutenticacao();
  const caminhoPrincipal =
    utilizador?.role === 'ADMIN' ? '/administracao' :
    utilizador?.role === 'CREATOR' ? '/formador' :
    utilizador ? '/painel' : '/registar';

  return (
    <>
      <SEO
        title="NEXO — Plataforma de Aprendizagem e Comunidade"
        description="Escolhe um curso prático, estuda com a comunidade e obtém certificados digitais nos cursos elegíveis."
        canonical="/"
        ogImage="/nexo_wordmark.png"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'EducationalOrganization',
          name: 'NEXO',
          url: origemSite,
          logo: new URL('/nexo_wordmark.svg', origemSite).href,
          description: 'Plataforma de cursos práticos, salas de estudo de voz e vídeo e comunidade.',
          sameAs: ['https://github.com/queirospedro7'],
        }}
      />

      <div className="landing-page-panel">
        <Abertura caminhoPrincipal={caminhoPrincipal} utilizador={utilizador} />

        <GaleriaPlataforma />
        <VideoApresentacao />
        <Plataforma />

        <PerguntasFrequentes />

        <section className="landing-instructors" aria-labelledby="landing-instructors-title" data-skip-scroll-reveal>
          <div className="landing-wrap landing-instructors__content">
            <h2 id="landing-instructors-title">Queres ensinar no NEXO?</h2>
            <Link className="landing-text-link" to="/formador/candidatar">Candidatura a formador <ArrowRight aria-hidden="true" /></Link>
          </div>
        </section>
        <VoltarAoTopo />
      </div>
      <Rodape />
    </>
  );
};

export default PaginaInicial;

