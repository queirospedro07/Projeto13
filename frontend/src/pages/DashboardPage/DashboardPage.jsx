import { lerJsonCompativel } from '../../utils/fieldCompatibility.js';
import { PaginaEstado } from '../../components/StatusPage';
import './DashboardPage.css';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LuArrowRight as ArrowRight,
  LuBookOpen as BookOpen,
  LuCompass as Compass,
  LuCirclePlay as PlayCircle,
  LuEyeOff as EyeOff,
  LuPin as Pin,
} from 'react-icons/lu';
import { useAutenticacao } from '../../contexts/AuthContext';
import { BarraProgresso } from '../../components/ProgressBar';
import { Botao } from '../../components/Button';
import { api } from '../../services/api';
import { formatarCursoPreco, formatarCategoria } from '../../utils/formatting';

function progressoDoCurso(inscricao) {
  return inscricao.isCompleted ? 100 : Math.min(100, Math.max(0, Math.round(inscricao.percentagemProgresso || 0)));
}

function CapaCurso({ curso }) {
  return curso.urlMiniatura ? (
    <img src={curso.urlMiniatura} alt="" decoding="async" />
  ) : (
    <BookOpen aria-hidden="true" />
  );
}

export const PainelPagina = () => {
  const { user: utilizador } = useAutenticacao();

  const [meusCursos, definirMeusCursos] = useState([]);
  const [recommendedCursos, definirRecommendedCursos] = useState([]);
  const [carregamento, definirCarregamento] = useState(true);
  const [erro, definirErro] = useState(false);
  const [revision, definirRevision] = useState(0);
  const [ocultarConcluido] = useState(() => {
    return (
      (localStorage.getItem('nexo_hide_completed') ??
        localStorage.getItem('learnspace_hide_completed')) === 'true'
    );
  });
  const [ocultoCursoIds, definirOcultoCursoIds] = useState(() => {
    try {
      return lerJsonCompativel(
        localStorage.getItem('nexo_hidden_courses') ||
          localStorage.getItem('learnspace_hidden_courses') ||
          '[]',
      );
    } catch {
      return [];
    }
  });
  const [afixadoCursoIds, definirAfixadoCursoIds] = useState(() => {
    try {
      return lerJsonCompativel(
        localStorage.getItem(`nexo_pinned_courses_${utilizador?.id}`) || '[]',
      );
    } catch {
      return [];
    }
  });

  const alternarAfixarCurso = (cursoId) => {
    definirAfixadoCursoIds((anterior) => {
      const isAfixado = anterior.includes(cursoId);
      const seguinte = isAfixado ? anterior.filter((id) => id !== cursoId) : [cursoId, ...anterior];
      if (utilizador?.id) {
        localStorage.setItem(`nexo_pinned_courses_${utilizador.id}`, JSON.stringify(seguinte));
        window.dispatchEvent(new Event('nexo_pins_changed'));
      }

      return seguinte;
    });
  };

  const alternarOcultarCurso = (cursoId) => {
    definirOcultoCursoIds((anterior) => {
      const seguinte = anterior.includes(cursoId)
        ? anterior.filter((id) => id !== cursoId)
        : [...anterior, cursoId];

      localStorage.setItem('nexo_hidden_courses', JSON.stringify(seguinte));
      window.dispatchEvent(new Event('nexo_courses_visibility_changed'));

      return seguinte;
    });
  };

  useEffect(() => {
    let ativo = true;

    definirCarregamento(true);
    definirErro(false);
    Promise.all([
      api.get('/cursos/minha-aprendizagem').then(({ data: dados }) => dados),
      api
        .get('/cursos', {
          params: {
            sort: 'popular',
          },
        })
        .then(({ data: dados }) => dados),
    ])
      .then(([inscricoes, cursos]) => {
        if (!ativo) return;
        definirMeusCursos(inscricoes || []);

        const enrolledIds = new Set((inscricoes || []).map((item) => item.idCurso));

        definirRecommendedCursos(
          (cursos || []).filter((curso) => !enrolledIds.has(curso.id)).slice(0, 3),
        );
      })
      .catch(() => {
        if (ativo) definirErro(true);
      })
      .finally(() => {
        if (ativo) definirCarregamento(false);
      });

    return () => {
      ativo = false;
    };
  }, [utilizador?.id, revision]);

  const concluidoCursosContar = meusCursos.filter((inscricao) => progressoDoCurso(inscricao) === 100).length;
  const obterTempoSaudacao = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';

    return 'Boa noite';
  };

  const visibleCursos = meusCursos
    .filter((evento) => {
      const cursoId = evento.course?.id || evento.idCurso;
      const isFinished = progressoDoCurso(evento) === 100;
      if (cursoId && ocultoCursoIds.includes(cursoId)) return false;
      if (ocultarConcluido && isFinished) return false;

      return true;
    })
    .sort((a, b) => {
      const aId = a.course?.id || a.idCurso;
      const bId = b.course?.id || b.idCurso;
      const aAfixado = afixadoCursoIds.includes(aId);
      const bAfixado = afixadoCursoIds.includes(bId);
      if (aAfixado && !bAfixado) return -1;
      if (!aAfixado && bAfixado) return 1;

      return 0;
    });
  const pendentes = visibleCursos.filter((inscricao) => inscricao.course && progressoDoCurso(inscricao) < 100);
  const primaryInscricao = pendentes.find((inscricao) => afixadoCursoIds.includes(inscricao.course.id)) ||
    pendentes.find((inscricao) => progressoDoCurso(inscricao) > 0) || pendentes[0];
  const cursoEmDestaque = primaryInscricao?.course;
  const progressoDestaque = primaryInscricao ? progressoDoCurso(primaryInscricao) : 0;

  if (carregamento)
    return (
      <PaginaEstado
        loading
        title="A preparar os teus cursos…"
        loadingVariant="dashboard"
      />
    );
  if (erro)
    return (
      <PaginaEstado
        title="Não foi possível carregar o painel"
        message="Verifica a ligação e tenta novamente. O teu progresso continua guardado."
        onRetry={() => definirRevision((valor) => valor + 1)}
      />
    );

  return (
    <div className="learning-dashboard">
      <header className="learning-dashboard__welcome">
        <h1>{obterTempoSaudacao()}, {utilizador?.name?.trim().split(/\s+/)[0] || 'estudante'}!</h1>
        {cursoEmDestaque && (
          <Botao as={Link} to="/explorar" variant="outline" leftIcon={<Compass aria-hidden="true" />}>
            Explorar cursos
          </Botao>
        )}
      </header>

      <div className="learning-dashboard__overview">
        <section className="learning-dashboard__resume" aria-label="Continuar a aprender" data-skip-scroll-reveal>
          {cursoEmDestaque ? (
            <>
              <div className="learning-dashboard__resume-copy">
                <p className="learning-dashboard__category">
                  {progressoDestaque > 0 ? 'Continua a aprender' : 'A tua próxima aula'}
                </p>
                <h2>{cursoEmDestaque.title}</h2>
                <div className="learning-dashboard__progress">
                  <BarraProgresso value={progressoDestaque} size="sm" />
                  <span>{progressoDestaque}% concluído</span>
                </div>
                <div className="learning-dashboard__actions">
                  <Botao as={Link} to={`/aprender/${cursoEmDestaque.id}`} leftIcon={<PlayCircle aria-hidden="true" />}>
                    {progressoDestaque > 0 ? 'Continuar curso' : 'Começar curso'}
                  </Botao>
                  <Link to={`/cursos/${cursoEmDestaque.id}`}>Ver programa</Link>
                </div>
              </div>
              <div className="learning-dashboard__cover learning-dashboard__cover--featured">
                <CapaCurso curso={cursoEmDestaque} />
              </div>
            </>
          ) : (
            <div className="learning-dashboard__resume-copy">
              <h2>{meusCursos.length ? 'Encontra o teu próximo curso' : 'O que queres aprender?'}</h2>
              <p>{meusCursos.length ? 'Escolhe um novo tema ou revisita as aulas na tua biblioteca.' : 'Explora o catálogo e escolhe o teu primeiro curso.'}</p>
              <div className="learning-dashboard__actions">
                <Botao as={Link} to="/explorar" rightIcon={<ArrowRight aria-hidden="true" />}>Explorar cursos</Botao>
              </div>
            </div>
          )}
        </section>

        <section className="learning-dashboard__summary" aria-labelledby="dashboard-summary" data-skip-scroll-reveal>
          <h2 id="dashboard-summary">A tua aprendizagem</h2>
          <dl>
            <div>
              <dt>Cursos inscritos</dt>
              <dd>{meusCursos.length}</dd>
            </div>
            <div>
              <dt>Cursos concluídos</dt>
              <dd>{concluidoCursosContar}</dd>
            </div>
          </dl>
          <Link className="learning-dashboard__text-link" to="/biblioteca">
            Abrir biblioteca <ArrowRight aria-hidden="true" />
          </Link>
        </section>
      </div>

      {visibleCursos.length > 0 && (
        <section className="learning-dashboard__section" aria-labelledby="dashboard-courses" data-skip-scroll-reveal>
          <div className="learning-dashboard__heading">
            <h2 id="dashboard-courses">Os teus cursos</h2>
          </div>
          <ul className="learning-dashboard__list">
            {visibleCursos.filter(({ course }) => course).map((inscricao) => {
              const { course: curso } = inscricao;
              const progresso = progressoDoCurso(inscricao);
              const afixado = afixadoCursoIds.includes(curso.id);
              return (
                <li key={curso.id} className="learning-dashboard__row">
                  <div className="learning-dashboard__cover"><CapaCurso curso={curso} /></div>
                  <div className="learning-dashboard__row-copy">
                    <Link to={`/cursos/${curso.id}`}>{curso.title}</Link>
                    <p>{progresso === 100 ? 'Concluído' : progresso === 0 ? 'Por começar' : `${progresso}% concluído`}</p>
                  </div>
                  <div className="learning-dashboard__row-actions">
                    <button type="button" className="learning-dashboard__icon" aria-label={`Afixar ${curso.title}`} title={afixado ? 'Desafixar curso' : 'Afixar curso'} aria-pressed={afixado} onClick={() => alternarAfixarCurso(curso.id)}>
                      <Pin aria-hidden="true" />
                    </button>
                    {progresso === 100 && (
                      <button type="button" className="learning-dashboard__icon" onClick={() => alternarOcultarCurso(curso.id)} aria-label={`Ocultar ${curso.title}`} title="Ocultar curso concluído">
                        <EyeOff aria-hidden="true" />
                      </button>
                    )}
                    <Link to={`/aprender/${curso.id}`} className="learning-dashboard__icon" aria-label={`Abrir aulas de ${curso.title}`} title="Abrir aulas">
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {recommendedCursos.length > 0 && (
        <section className="learning-dashboard__section" aria-labelledby="dashboard-recommended" data-skip-scroll-reveal>
          <div className="learning-dashboard__heading">
            <h2 id="dashboard-recommended">Cursos para descobrir</h2>
            <Link className="learning-dashboard__text-link" to="/explorar">
              Ver catálogo <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <ul className="learning-dashboard__recommendations">
            {recommendedCursos.map((curso) => (
              <li key={curso.id}>
                <Link to={`/cursos/${curso.id}`} className="learning-dashboard__recommendation">
                  <div className="learning-dashboard__cover"><CapaCurso curso={curso} /></div>
                  <div className="learning-dashboard__recommendation-copy">
                    <p>{formatarCategoria(curso.category)}</p>
                    <h3>{curso.title}</h3>
                    <span>{formatarCursoPreco(curso)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default PainelPagina;
