import { Link } from 'react-router-dom';
import { SEO } from '../../components/SEO';
import { Botao } from '../../components/Button';
import { LigacoesPublicas } from '../../components/PublicPages/PublicPages';
import './NotFoundPage.css';

export function PaginaNaoEncontrada() {
  return (
    <>
      <SEO title="Página não encontrada — NEXO" description="O endereço já não está disponível no NEXO." />
      <div className="not-found-page">
        <h1>Página não encontrada</h1>
        <p>Confirma o endereço ou volta à página inicial.</p>
        <div className="not-found-page__actions">
          <Botao as={Link} to="/">Página inicial</Botao>
          <Botao as={Link} variant="outline" to="/explorar">Explorar cursos</Botao>
        </div>
        <LigacoesPublicas />
      </div>
    </>
  );
}

export default PaginaNaoEncontrada;
