import { podeEnsinar } from '../../utils/permissions';
import './NavigationBar.css';
import Notificacoes from '../Notifications/Notifications';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LuLogOut as LogOut,
  LuPlus as Plus,
  LuBookOpen as BookOpen,
  LuSettings as Settings,
  LuChartNoAxesColumn as BarChart3,
  LuArrowRight as ArrowRight,
  LuMessageSquare as MessageSquare,
  LuUser as UserIcon,
  LuSparkles as Sparkles,
  LuShield as Shield,
  LuSearch as Search,
  LuMenu as Menu,
} from 'react-icons/lu';
import { useAutenticacao } from '../../contexts/AuthContext';
import { Avatar } from '../Avatar';
import { Logotipo, LogotipoIcone } from '../Logo';
import { useAvisos } from '../Alerts';
import { PesquisaGlobal } from '../GlobalSearch';

export const BarraNavegacao = () => {
  const { user: utilizador, terminarSessao: terminarSessao } = useAutenticacao();
  const { toast: aviso } = useAvisos();
  const navigate = useNavigate();
  const localizacao = useLocation();
  const ePaginaInicial = localizacao.pathname === '/';
  const ePaginaAcesso = ['/entrar', '/registar'].includes(localizacao.pathname);
  const eAreaGestao = /^\/(formador|administracao)(\/|$)/.test(localizacao.pathname);
  const [mostrarPerfilMenu, definirMostrarPerfilMenu] = useState(false);
  const [mostrarMobilePesquisar, definirMostrarMobilePesquisar] = useState(false);
  const barraRef = useRef(null);

  useEffect(() => {
    if (!ePaginaInicial) return undefined;
    const barra = barraRef.current;

    function atualizarBarra() {
      barra.toggleAttribute('data-docked', window.scrollY > 36);
    }

    atualizarBarra();
    window.addEventListener('scroll', atualizarBarra, { passive: true });
    return () => {
      window.removeEventListener('scroll', atualizarBarra);
      barra.removeAttribute('data-docked');
    };
  }, [ePaginaInicial]);

  const tratarTerminarSessao = () => {
    terminarSessao();
    definirMostrarPerfilMenu(false);
    aviso({
      title: 'Sessão Encerrada',
      message: 'Desconectado com sucesso da plataforma.',
      type: 'info',
    });
    navigate('/entrar');
  };

  const isFormador = podeEnsinar(utilizador);
  const isAdministracao = utilizador?.role === 'ADMIN';
  const homeDestino = utilizador
    ? isAdministracao
      ? '/administracao'
      : isFormador
        ? '/formador'
        : '/painel'
    : '/';

  return (
    <>
      <header ref={barraRef} className={`navbar-header app-navbar${ePaginaInicial ? ' navbar-landing' : ''}`}>
        <div className="navbar-panel">

          <div className="navbar-panel-2">
            <Link
              to={homeDestino}
              className="navbar-link ui-group"
            >
              <Logotipo
                size="md"
                showText={true}
              />
              {ePaginaInicial && <LogotipoIcone className="navbar-landing__mark" />}
            </Link>
          </div>

          {ePaginaInicial && !utilizador ? (
            <nav className="navbar-landing__links" aria-label="Nesta página">
              <Link to="/explorar">Cursos</Link>
              <a href="#apresentacao">Vídeo</a>
              <a href="#plataforma">Plataforma</a>
              <a href="#faq">FAQ</a>
            </nav>
          ) : (
            <div className="navbar-panel-3">
              <PesquisaGlobal />
            </div>
          )}


          <div className="navbar-panel-2">

            {utilizador && (
              <button
                onClick={() => definirMostrarMobilePesquisar((v) => !v)}
                className="navbar-button"
                title="Pesquisar"
                aria-label="Abrir pesquisa"
              >
                <Search className="navbar-search" />
              </button>
            )}

            {!utilizador ? (
              <div key={ePaginaAcesso ? localizacao.pathname : 'acoes'} className="navbar-panel-4" data-auth-entry={ePaginaAcesso || undefined}>
                <Link
                  to="/entrar"
                  className="navbar-link-2"
                >
                  Iniciar Sessão
                </Link>
                <Link
                  to="/registar"
                  className="navbar-link-3"
                >
                  <span>Criar Conta</span>
                  <ArrowRight className="navbar-arrow-right" />
                </Link>
                {ePaginaInicial && (
                  <details className="navbar-landing__mobile-menu">
                    <summary aria-label="Secções da página"><Menu aria-hidden="true" /></summary>
                    <nav aria-label="Nesta página" onClick={(evento) => {
                      if (evento.target.closest('a')) evento.currentTarget.parentElement.open = false;
                    }}>
                      <Link to="/explorar">Cursos</Link>
                      <a href="#apresentacao">Vídeo</a>
                      <a href="#plataforma">Plataforma</a>
                      <a href="#faq">Perguntas frequentes</a>
                    </nav>
                  </details>
                )}
              </div>
            ) : (
              <div className="navbar-panel-5">
                <Notificacoes key={utilizador.id} />
                {isFormador && !eAreaGestao && (
                  <Link
                    to="/formador/cursos/novo"
                    className="navbar-link-4"
                  >
                    <Plus className="navbar-search" />
                    <span>Criar curso</span>
                  </Link>
                )}

                <div className="navbar-panel-6">
                  <button
                    onClick={() => definirMostrarPerfilMenu(!mostrarPerfilMenu)}
                    className="navbar-button-3"
                    aria-label={`Abrir menu de ${utilizador.name}`}
                    aria-expanded={mostrarPerfilMenu}
                  >
                    <Avatar
                      src={utilizador.urlAvatar}
                      name={utilizador.name}
                      size="sm"
                      status="online"
                      role={utilizador.role}
                    />
                  </button>

                  {mostrarPerfilMenu && (
                    <>
                      <div
                        className="navbar-panel-7"
                        onClick={() => definirMostrarPerfilMenu(false)}
                      />
                      <div className="navbar-panel-8">

                        <div className="navbar-panel-9">
                          <Avatar
                            src={utilizador.urlAvatar}
                            name={utilizador.name}
                            size="sm"
                            role={utilizador.role}
                          />
                          <div className="navbar-panel-10">
                            <p className="navbar-description">{utilizador.name}</p>
                            <p className="navbar-description-2">{utilizador.email}</p>
                            <span
                              className={`navbar-label ${isAdministracao ? 'navbar-label-2' : isFormador ? 'navbar-label-3' : 'navbar-label-4'}`}
                            >
                              {isAdministracao
                                ? isFormador
                                  ? 'Administracao & Formador'
                                  : 'Administrador'
                                : isFormador
                                  ? 'Formador'
                                  : 'Aluno'}
                            </span>
                          </div>
                        </div>

                        <Link
                          to="/perfil"
                          onClick={() => definirMostrarPerfilMenu(false)}
                          className="navbar-link-5"
                        >
                          <UserIcon className="navbar-user-icon" />
                          <span>O Meu Perfil</span>
                        </Link>

                        <Link
                          to="/mensagens"
                          onClick={() => definirMostrarPerfilMenu(false)}
                          className="navbar-link-5"
                        >
                          <MessageSquare className="navbar-message-square" />
                          <span>Mensagens & Chamadas</span>
                        </Link>

                        {isAdministracao && (
                          <Link
                            to="/administracao"
                            onClick={() => definirMostrarPerfilMenu(false)}
                            className="navbar-link-6"
                          >
                            <Shield className="navbar-sun" />
                            <span>Painel de Administração</span>
                          </Link>
                        )}

                        {isFormador && (
                          <Link
                            to="/formador"
                            onClick={() => definirMostrarPerfilMenu(false)}
                            className="navbar-link-5"
                          >
                            <BarChart3 className="navbar-message-square" />
                            <span>Formação</span>
                          </Link>
                        )}

                        <Link
                          to="/biblioteca"
                          onClick={() => definirMostrarPerfilMenu(false)}
                          className="navbar-link-5"
                        >
                          <BookOpen className="navbar-message-square" />
                          <span>Os Meus Cursos</span>
                        </Link>

                        {!isAdministracao && utilizador?.role !== 'CREATOR' && (
                          <Link
                            to="/formador/candidatar"
                            onClick={() => definirMostrarPerfilMenu(false)}
                            className="navbar-link-7"
                          >
                            <Sparkles className="navbar-user-icon" />
                            <span>Candidatura a Formador</span>
                          </Link>
                        )}

                        <Link
                          to="/definicoes"
                          onClick={() => definirMostrarPerfilMenu(false)}
                          className="navbar-link-5"
                        >
                          <Settings className="navbar-settings" />
                          <span>Definições da Conta</span>
                        </Link>

                        <div className="navbar-panel-11" />

                        <button
                          onClick={tratarTerminarSessao}
                          className="navbar-button-4"
                        >
                          <LogOut className="navbar-search" />
                          <span>Terminar Sessão</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>


        {mostrarMobilePesquisar && (
          <div className="navbar-panel-12 navbar-mobile-search-surface">
            <PesquisaGlobal onClose={() => definirMostrarMobilePesquisar(false)} />
          </div>
        )}
      </header>
    </>
  );
};

export default BarraNavegacao;
