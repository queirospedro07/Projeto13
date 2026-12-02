import { useRef, useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { EstruturaAcesso } from '../../components/PublicPages/PublicPages';
import { CampoAcesso, mostrarErrosAcesso } from '../../components/PublicPages/CamposAcesso';
import { SEO } from '../../components/SEO';
import { useAutenticacao } from '../../contexts/AuthContext';

const emDesenvolvimentoLocal = import.meta.env.DEV &&
  ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

const regras = [
  ['Pelo menos 13 caracteres', (valor) => [...valor].length >= 13],
  ['Uma letra maiúscula', (valor) => /\p{Lu}/u.test(valor)],
  ['Uma letra minúscula', (valor) => /\p{Ll}/u.test(valor)],
  ['Um número', (valor) => /\p{Nd}/u.test(valor)],
  ['Um símbolo, como !, # ou ?', (valor) => /[\p{P}\p{S}]/u.test(valor)],
];

function validarRegisto(formulario, { name, username, email, password, confirmPassword, termosAceites }) {
  const erros = {};
  if ([...name].length < 2 || [...name].length > 80) erros.name = 'Introduz um nome com 2 a 80 caracteres.';
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) erros.username = 'Usa 3 a 30 letras sem acentos, algarismos ou _.';
  if (formulario.elements.email.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) {
    erros.email = 'Introduz um e-mail válido.';
  }
  if (new TextEncoder().encode(password).length > 72) erros.password = 'A palavra-passe é demasiado longa. Encurta-a ou usa menos símbolos.';
  else if (/\p{Cc}/u.test(password)) erros.password = 'Remove os caracteres de controlo.';
  else if (regras.some(([, valida]) => !valida(password))) erros.password = 'Cumpre todos os requisitos da lista.';
  if (!confirmPassword) erros.confirmPassword = 'Repete a palavra-passe.';
  else if (confirmPassword !== password) erros.confirmPassword = 'As palavras-passe não coincidem.';
  if (!termosAceites) erros.termosAceites = 'Aceita os termos e a política de privacidade para continuar.';
  return erros;
}

export function PaginaRegisto() {
  const { registar, user } = useAutenticacao();
  const [erros, definirErros] = useState({});
  const [falha, definirFalha] = useState('');
  const [aEnviar, definirEnvio] = useState(false);
  const [palavraPasseAtual, definirPalavraPasseAtual] = useState('');
  const envioEmCurso = useRef(false);
  const navigate = useNavigate();

  if (user) return <Navigate to="/painel" replace />;

  function limparCampo(evento) {
    const { name, value } = evento.target;
    if (name === 'password') definirPalavraPasseAtual(value);
    definirErros((anteriores) => anteriores[name] || (name === 'password' && anteriores.confirmPassword)
      ? { ...anteriores, [name]: undefined, ...(name === 'password' && { confirmPassword: undefined }) }
      : anteriores);
    definirFalha('');
  }

  async function submeter(evento) {
    evento.preventDefault();
    if (envioEmCurso.current) return;
    const formulario = evento.currentTarget;
    const campos = new FormData(formulario);
    const dados = {
      name: campos.get('name').trim(),
      username: campos.get('username').trim(),
      email: campos.get('email').trim(),
      password: campos.get('password'),
      termosAceites: campos.has('termosAceites'),
    };
    definirFalha('');
    if (mostrarErrosAcesso(formulario, validarRegisto(formulario, { ...dados, confirmPassword: campos.get('confirmPassword') }), definirErros)) return;

    envioEmCurso.current = true;
    definirEnvio(true);
    try {
      await registar(dados);
      navigate('/painel');
    } catch (erro) {
      if (!mostrarErrosAcesso(formulario, erro.campos || {}, definirErros)) {
        if (erro.status && erro.status < 500) definirFalha(erro.message);
        else if (emDesenvolvimentoLocal) definirFalha('A API do NEXO não respondeu. Abre o start.bat e usa o endereço indicado na janela.');
        else definirFalha('Não foi possível criar a conta. Tenta novamente.');
      }
    } finally {
      envioEmCurso.current = false;
      definirEnvio(false);
    }
  }

  return (
    <>
      <SEO title="Criar conta — NEXO" description="Cria uma conta gratuita no NEXO." canonical="/registar" />
      <EstruturaAcesso titulo="Criar conta">
        {falha && <p className="public-auth__error" role="alert">{falha}</p>}
        <form className="public-auth__form" onSubmit={submeter} onChange={limparCampo} noValidate aria-busy={aEnviar}>
          <CampoAcesso id="register-name" name="name" label="Nome completo" autoComplete="name" erro={erros.name} />
          <CampoAcesso id="register-username" name="username" label="Nome de utilizador" autoComplete="username" autoCapitalize="none" spellCheck={false} erro={erros.username} />
          <CampoAcesso id="register-email" name="email" label="E-mail" type="email" autoComplete="email" erro={erros.email} />
          <div className="public-auth__columns">
            <CampoAcesso id="register-password" name="password" label="Palavra-passe" type="password" autoComplete="new-password" erro={erros.password} aria-describedby="register-password-rules" />
            <CampoAcesso id="register-confirmPassword" name="confirmPassword" label="Confirmar palavra-passe" type="password" autoComplete="new-password" textoVisibilidade="confirmação da palavra-passe" erro={erros.confirmPassword} />
          </div>
          <ul id="register-password-rules" className="public-auth__rules" aria-label="Requisitos da palavra-passe">
            {regras.map(([texto, valida]) => {
              const cumprida = valida(palavraPasseAtual);
              return <li key={texto} data-valid={cumprida}><span aria-hidden="true">{cumprida ? '✓' : '○'}</span><span className="public-auth__rule-status">{cumprida ? 'Cumprido. ' : 'Por cumprir. '}</span>{texto}</li>;
            })}
          </ul>
          <div>
            <div className="public-auth__check">
              <input id="accept-terms" name="termosAceites" type="checkbox" required
                aria-invalid={Boolean(erros.termosAceites)} aria-describedby={erros.termosAceites ? 'accept-terms-message' : undefined} />
              <label htmlFor="accept-terms">
                Li e aceito os <Link to="/termos" target="_blank">termos de utilização</Link> e a{' '}
                <Link to="/privacidade" target="_blank">política de privacidade</Link>.
              </label>
            </div>
            {erros.termosAceites && <p className="public-auth__field-error" id="accept-terms-message">{erros.termosAceites}</p>}
          </div>
          <button type="submit" disabled={aEnviar} className="public-auth__submit">{aEnviar ? 'A criar conta…' : 'Criar conta'}</button>
        </form>
        <p className="public-auth__alternate">Já tens conta? <Link to="/entrar">Iniciar sessão</Link></p>
      </EstruturaAcesso>
    </>
  );
}

export default PaginaRegisto;
