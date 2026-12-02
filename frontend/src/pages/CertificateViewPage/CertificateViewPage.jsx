import './CertificateViewPage.css';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LuArrowLeft as ArrowLeft, LuDownload as Download } from 'react-icons/lu';
import { Botao } from '../../components/Button';
import { EsqueletoPagina } from '../../components/Skeleton';
import { SEO } from '../../components/SEO';
import { api } from '../../services/api';

export const CertificadoVistaPagina = () => {
  const { id } = useParams();
  const [certificado, definirCertificado] = useState(null);
  const [carregamento, definirCarregamento] = useState(true);
  const [aDescarregar, definirADescarregar] = useState(false);
  const [erroPdf, definirErroPdf] = useState('');

  useEffect(() => {
    const abortador = new AbortController();
    definirCarregamento(true);
    definirErroPdf('');
    api.get(`/certificados/verificar/${encodeURIComponent(id)}`, { signal: abortador.signal })
      .then(({ data }) => definirCertificado(data))
      .catch(() => {
        if (!abortador.signal.aborted) definirCertificado(null);
      })
      .finally(() => {
        if (!abortador.signal.aborted) definirCarregamento(false);
      });
    return () => abortador.abort();
  }, [id]);

  const descarregarPdf = async () => {
    definirADescarregar(true);
    definirErroPdf('');
    try {
      const { data } = await api.get(`/certificados/pdf/${encodeURIComponent(id)}`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(data);
      const ancora = document.createElement('a');
      ancora.href = url;
      ancora.download = 'certificado-nexo.pdf';
      document.body.append(ancora);
      ancora.click();
      ancora.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      definirErroPdf('Não foi possível descarregar o certificado. Tenta novamente.');
    } finally {
      definirADescarregar(false);
    }
  };

  if (carregamento) return <EsqueletoPagina label="A carregar certificado" />;

  return (
    <div className="certificate-page">
      <SEO title="Certificado de conclusão | NEXO" description="Consulta o certificado na tua conta NEXO." />
      <div className="certificate-toolbar">
        <Botao as={Link} to="/biblioteca" variant="secondary" leftIcon={<ArrowLeft />}>Voltar aos meus cursos</Botao>
        {certificado && (
          <Botao type="button" onClick={descarregarPdf} disabled={aDescarregar} leftIcon={<Download />}>
            {aDescarregar ? 'A descarregar…' : 'Descarregar PDF'}
          </Botao>
        )}
      </div>
      {erroPdf && <p className="certificate-error" role="alert">{erroPdf}</p>}
      {certificado ? (
        <article className="certificate-document">
          <img src="/nexo_wordmark.svg" alt="NEXO" width="100" height="22" />
          <h1>Certificado de conclusão</h1>
          <p>A NEXO certifica que</p>
          <p className="certificate-name">{certificado.nomeDestinatario}</p>
          <p>concluiu com aproveitamento o curso</p>
          <h2>{certificado.tituloCurso}</h2>
          <dl>
            <div>
              <dt>Data de emissão</dt>
              <dd>
                <time dateTime={certificado.emitidoEm}>
                  {new Intl.DateTimeFormat('pt-PT', {
                    dateStyle: 'long',
                    timeZone: 'Europe/Lisbon',
                  }).format(new Date(certificado.emitidoEm))}
                </time>
              </dd>
            </div>
            <div>
              <dt>Código da credencial</dt>
              <dd>{certificado.idCredencial}</dd>
            </div>
          </dl>
        </article>
      ) : (
        <div className="certificate-unavailable">
          <h1>Certificado indisponível</h1>
          <p>Os certificados emitidos para a tua conta estão disponíveis nos respetivos cursos.</p>
        </div>
      )}
    </div>
  );
};

export default CertificadoVistaPagina;
