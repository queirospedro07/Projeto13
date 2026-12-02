import { useState } from 'react';
import { LuEye as Eye, LuEyeOff as EyeOff } from 'react-icons/lu';

export function CampoAcesso({ id, label, type = 'text', erro, ajuda, textoVisibilidade = 'palavra-passe', 'aria-describedby': descricao, ...props }) {
  const [visivel, definirVisivel] = useState(false);
  const palavraPasse = type === 'password';
  const mensagem = erro || ajuda;
  const idsMensagem = [mensagem && `${id}-message`, descricao].filter(Boolean).join(' ');
  const Icone = visivel ? EyeOff : Eye;

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className={palavraPasse ? 'public-auth__field public-auth__field--password' : 'public-auth__field'}>
        <input
          {...props}
          id={id}
          type={palavraPasse && visivel ? 'text' : type}
          aria-invalid={Boolean(erro)}
          aria-describedby={idsMensagem || undefined}
          required
        />
        {palavraPasse && (
          <button type="button" onClick={() => definirVisivel(!visivel)} aria-controls={id}
            aria-label={`${visivel ? 'Ocultar' : 'Mostrar'} ${textoVisibilidade}`}>
            <Icone aria-hidden="true" />
          </button>
        )}
      </div>
      {mensagem && <p id={`${id}-message`} className={erro ? 'public-auth__field-error' : 'public-auth__hint'}>{mensagem}</p>}
    </div>
  );
}

export function mostrarErrosAcesso(formulario, erros, definirErros) {
  definirErros(erros);
  const campo = [...formulario.elements].find((elemento) => erros[elemento.name]);
  if (campo) requestAnimationFrame(() => campo.focus());
  return Boolean(campo);
}
