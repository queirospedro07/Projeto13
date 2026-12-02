import { useEffect, useEffectEvent, useState } from 'react';
import {
  LuExternalLink as ExternalLink,
  LuCircleCheck as CheckCircle2,
  LuFolderOpen as FolderOpen,
  LuLoaderCircle as Loader2,
} from 'react-icons/lu';
import { api } from '../../services/api';
import { Botao } from '../Button';
import { seguroExternoUrl } from '../../utils/safeUrl';
import './ProjectSubmission.css';

export function ProjetoSubmissao({
  idAula: aulaId,
  title: titulo,
  description: descricao,
  onApproved: onAprovado,
  onProgressReady,
}) {
  const [submissao, definirSubmissao] = useState(null);
  const [url, definirUrl] = useState('');
  const [busy, definirBusy] = useState(true);
  const [erro, definirErro] = useState('');
  const [reload, definirReload] = useState(0);
  const sinalizarAprovacao = useEffectEvent((aprovado) => onProgressReady?.(aprovado));

  useEffect(() => {
    sinalizarAprovacao(!busy && submissao?.status === 'APPROVED');
  }, [busy, submissao]);

  useEffect(() => {
    let ativo = true;

    definirBusy(true);
    api
      .get(`/projetos/lesson/${aulaId}`)
      .then(({ data: dados }) => dados)
      .then((dados) => {
        if (ativo) {
          definirSubmissao(dados);
          definirUrl(dados?.url || '');
        }
      })
      .catch((evento) => {
        if (ativo) definirErro(evento.message);
      })
      .finally(() => {
        if (ativo) definirBusy(false);
      });

    return () => {
      ativo = false;
    };
  }, [aulaId, reload]);

  const submeter = async (evento) => {
    evento.preventDefault();
    definirErro('');

    const seguro = seguroExternoUrl(url);
    if (!seguro || seguro.startsWith('/'))
      return definirErro('Introduz um link completo que comece por https:// ou http://.');
    definirBusy(true);
    try {
      definirSubmissao(
        await api
          .post(`/projetos/lesson/${aulaId}`, {
            url: seguro,
          })
          .then(({ data: dados }) => dados),
      );
    } catch (evento2) {
      definirErro(evento2.message);
    } finally {
      definirBusy(false);
    }
  };

  return (
    <section className="project-submission">
      <FolderOpen aria-hidden="true" />
      <span>PROJETO DA AULA</span>
      <h2>{titulo}</h2>
      <p>
        {descricao ||
          'Partilha o teu trabalho para o formador o avaliar.'}
      </p>
      {erro && (
        <p
          role="alert"
          className="project-error"
        >
          {erro}
        </p>
      )}
      {busy && (
        <p role="status">
          <Loader2 />A carregar…
        </p>
      )}
      {submissao && (
        <div
          className="project-status"
          role="status"
        >
          <strong>
            {submissao.status === 'APPROVED'
              ? 'Projeto aprovado'
              : submissao.status === 'CHANGES_REQUESTED'
                ? 'O formador pediu alterações'
                : 'Projeto enviado para avaliação'}
          </strong>
          <a
            href={seguroExternoUrl(submissao.url)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver projeto
            <ExternalLink />
          </a>
          {submissao.feedback && <p>{submissao.feedback}</p>}
          <Botao
            variant="outline"
            size="sm"
            onClick={() => definirReload((n) => n + 1)}
            disabled={busy}
          >
            Atualizar estado
          </Botao>
        </div>
      )}
      {submissao?.status === 'APPROVED' ? onAprovado && (
        <Botao
          onClick={onAprovado}
          leftIcon={<CheckCircle2 />}
        >
          Concluir aula
        </Botao>
      ) : (
        <form onSubmit={submeter}>
          <label htmlFor="project-url">Link do projeto</label>
          <p id="project-url-help">
            Pode ser um documento Word, um PDF, uma pasta partilhada, um site ou um repositório.
            Confirma que o formador tem permissão para abrir o link.
          </p>
          <input
            id="project-url"
            type="url"
            required
            maxLength={2000}
            placeholder="https://"
            aria-describedby="project-url-help"
            value={url}
            onChange={(evento) => definirUrl(evento.target.value)}
            disabled={busy}
          />
          <Botao
            type="submit"
            isLoading={busy}
          >
            {submissao ? 'Enviar nova versão' : 'Submeter projeto'}
          </Botao>
        </form>
      )}
    </section>
  );
}
