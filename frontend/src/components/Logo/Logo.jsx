import './Logo.css';
import { Link } from 'react-router-dom';

export const LogotipoIcone = ({ className = 'logo-icon' }) => (
  <img src="/favicon.svg?v=6" alt="" aria-hidden="true" className={className} />
);

export const Logotipo = ({ size = 'md', showText = true, to, className = '', iconOnly = false }) => {
  const conteudo = (
    <span className={`logo-panel logo-panel--${size} ${className}`} role="img" aria-label="NEXO">
      {showText && !iconOnly ? (
        <img className="logo-wordmark" src="/nexo_wordmark.svg" alt="" width="528" height="114" />
      ) : (
        <LogotipoIcone />
      )}
    </span>
  );

  return to ? <Link to={to} className="logo-link ui-group">{conteudo}</Link> : conteudo;
};

export default Logotipo;
