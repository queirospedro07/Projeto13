import { useRef, useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { EstruturaAcesso } from '../../components/PublicPages/PublicPages';
import { CampoAcesso, mostrarErrosAcesso } from '../../components/PublicPages/CamposAcesso';
import { SEO } from '../../components/SEO';
import { useAutenticacao } from '../../contexts/AuthContext';

const destinosPorCargo = { ADMIN: '/administracao', CREATOR: '/formador' };

export function PaginaIniciarSessao() {
  const { iniciarSessao, user } = useAutenticacao();
  const [erros, definirErros] = useState({});
  const [falha, definirFalha] = useState('');
  const [aEnviar, definirEnvio] = useState(false);
  const envioEmCurso = useRef(false);
  const navigate = useNavigate();
  const localizacao = useLocation();
  const obterDestino = (cargo) => localizacao.state?.from?.pathname || destinosPorCargo[cargo] || '/painel';

  if (user) return <Navigate to={obterDestino(user.role)} replace />;

  function limparCampo(evento) {
    const { name } = evento.target;
    definirErros((anteriores) => anteriores[name] ? { ...anteriores, [name]: undefined } : anteriores);
    definirFalha('');
  }

  async function submeter(evento) {
    evento.preventDefault();
    if (envioEmCurso.current) return;
    const formulario = evento.currentTarget;
    const campos = new FormData(formulario);
    const identificador = campos.get('iniciarSessao').trim();
    const password = campos.get('password');
    const problemas = {};
    if (!identificador) problemas.iniciarSessao = 'Introduz o teu e-mail ou nome de utilizador.';
    else if (identificador.length > 254) problemas.iniciarSessao = 'O e-mail ou nome de utilizador é demasiado longo.';
    if (!password) problemas.password = 'Introduz a tua palavra-passe.';
    else if ([...password].length > 128) problemas.password = 'A palavra-passe é demasiado longa.';
    definirFalha('');
    if (mostrarErrosAcesso(formulario, problemas, definirErros)) return;

    envioEmCurso.current = true;
    definirEnvio(true);
    try {
      const utilizador = await iniciarSessao({ iniciarSessao: identificador, password }, campos.has('remember'));
      navigate(obterDestino(utilizador?.role), { replace: true });
    } catch (erro) {
      if (!mostrarErrosAcesso(formulario, erro.campos || {}, definirErros)) {
        definirFalha(erro.status === 401
          ? 'O e-mail, o nome de utilizador ou a palavra-passe estão incorretos.'
          : erro.status && erro.status < 500 ? erro.message : 'Não foi possível iniciar sessão. Tenta novamente.');
      }
    } finally {
      envioEmCurso.current = false;
      definirEnvio(false);
    }
  }

  return (
    <>
      <SEO title="Iniciar sessão — NEXO" description="Acede à tua conta NEXO." canonical="/entrar" />
      <EstruturaAcesso titulo="Iniciar sessão">
        {falha && <p className="public-auth__error" role="alert">{falha}</p>}
        <form className="public-auth__form" onSubmit={submeter} onChange={limparCampo} noValidate aria-busy={aEnviar}>
          <CampoAcesso id="login-identifier" name="iniciarSessao" label="E-mail ou nome de utilizador" autoComplete="username" autoCapitalize="none" spellCheck={false} erro={erros.iniciarSessao} />
          <CampoAcesso id="login-password" name="password" label="Palavra-passe" type="password" autoComplete="current-password" erro={erros.password} />
          <div className="public-auth__check">
            <input id="remember" name="remember" type="checkbox" />
            <label htmlFor="remember">Manter a sessão iniciada</label>
          </div>
          <button type="submit" disabled={aEnviar} className="public-auth__submit">{aEnviar ? 'A entrar…' : 'Iniciar sessão'}</button>
        </form>
        <p className="public-auth__alternate">Ainda não tens conta? <Link to="/registar">Criar conta</Link></p>
      </EstruturaAcesso>
    </>
  );
}

export default PaginaIniciarSessao;
