import { Link } from 'react-router-dom';
import { LuMail as Mail } from 'react-icons/lu';
import { SEO } from '../../components/SEO';
import { DocumentoPublico } from '../../components/PublicPages/PublicPages';

const seccoes = [
  ['responsavel', 'Responsável pelo tratamento'],
  ['dados', 'Dados pessoais recolhidos'],
  ['finalidades', 'Finalidades do tratamento'],
  ['conservacao', 'Segurança e conservação'],
  ['direitos', 'Os teus direitos'],
  ['contacto', 'Contacto'],
];

export const PaginaPoliticaPrivacidade = () => {
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL || '';

  return (
    <>
      <SEO
        title="Política de Privacidade — NEXO"
        description="Informação sobre os dados pessoais utilizados pela plataforma NEXO e contactos para questões de privacidade."
        canonical="/privacidade"
      />

      <DocumentoPublico
        titulo="Política de privacidade"
        descricao="Última atualização: 1 de outubro de 2026 • Em conformidade com o RGPD (Regulamento UE 2016/679)"
        seccoes={seccoes}
      >

        <section id="responsavel" data-skip-scroll-reveal>
          <h2>1. Enquadramento e Responsável pelo Tratamento</h2>
          <p>
            A plataforma <strong>NEXO</strong> (doravante designada por &quot;NEXO&quot; ou
            &quot;Plataforma&quot;) assume o compromisso rigoroso de proteger a privacidade e os
            dados pessoais de todos os seus alunos, formadores, mentores e visitantes, em
            estrita conformidade com a legislação portuguesa e o{' '}
            <strong>
              Regulamento Geral sobre a Proteção de Dados (RGPD - Regulamento UE 2016/679)
            </strong>
            .
          </p>
          <p>
            Para quaisquer questões relativas ao tratamento dos seus dados ou exercício dos seus
            direitos, contacte o responsável pela plataforma:{' '}
            {contactEmail ? (
              <a
                href={`mailto:${contactEmail}`}

              >
                {contactEmail}
              </a>
            ) : (
              'contacto de privacidade por configurar.'
            )}
          </p>
        </section>


        <section id="dados" data-skip-scroll-reveal>
          <h2>2. Que Dados Pessoais Recolhemos</h2>
          <ul>
            <li>
              <strong>Dados de Identificação e Registo:</strong> Nome, endereço de correio
              eletrónico, nome de utilizador, fotografia de perfil e palavra-passe encriptada
              (via bcrypt com salt rounds reforçado).
            </li>
            <li>
              <strong>Dados de Formação e Desempenho:</strong> Cursos em que se inscreve, aulas
              concluídas, progresso percentual, notas de questionários, medalhas conquistadas e
              certificados emitidos com código de autenticação único.
            </li>
            <li>
              <strong>Comunicações:</strong> Mensagens diretas entre pares, mensagens nas salas
              de mentoria e histórico de chamadas.
            </li>
            <li>
              <strong>Dados de Candidatura a Formador:</strong> Biografia, experiência
              formativa, amostras curriculares e dados submetidos no inquérito de candidatura.
            </li>
            <li>
              <strong>Dados Técnicos de Navegação:</strong> Endereço IP (anonimizado), registos
              de acesso, tipo de navegador e sistema operativo.
            </li>
          </ul>
        </section>


        <section id="finalidades" data-skip-scroll-reveal>
          <h2>3. Finalidades do Tratamento e Fundamento Jurídico</h2>
          <p>
            O tratamento dos dados é efetuado com base nas seguintes finalidades e fundamentos
            legais:
          </p>
          <ul>
            <li>
              <strong>Execução de Contrato:</strong> Prestação dos serviços da plataforma
              educativa, transmissão de aulas em vídeo, registo de progresso e emissão de
              diplomas verificáveis.
            </li>
            <li>
              <strong>Comunicações WebRTC em Tempo Real:</strong> Estabelecer salas de áudio e
              vídeo encriptadas de ponta a ponta sem gravação de transmissões sem consentimento
              expresso.
            </li>
            <li>
              <strong>Cumprimento de Obrigações Legais:</strong> Emissão de comprovativos,
              faturação e combate a fraudes ou violações dos termos.
            </li>
            <li>
              <strong>Interesse Legítimo:</strong> Manutenção da segurança da infraestrutura,
              prevenção de abusos e otimização da experiência de utilização.
            </li>
          </ul>
        </section>


        <section id="conservacao" data-skip-scroll-reveal>
          <h2>4. Medidas de Segurança e Prazos de Conservação</h2>
          <p>
            Implementamos rigorosas salvaguardas técnicas e organizativas, incluindo
            comunicações protegidas por HTTPS/TLS, chaves criptográficas seguras em JWT e
            proteção ativa contra ataques de injeção e CSRF.
          </p>
          <p>
            Os seus dados são conservados enquanto mantiver a sua conta ativa. Caso solicite a
            eliminação da sua conta, os dados pessoais associados serão permanentemente
            eliminados ou anonimizados no prazo máximo de 30 dias, ressalvadas as obrigações
            legais de conservação fiscal ou contratual.
          </p>
        </section>


        <section id="direitos" data-skip-scroll-reveal>
          <h2>5. Os Seus Direitos enquanto Titular</h2>
          <p>Ao abrigo do RGPD, tem o direito inalienável de:</p>
          <ul>
            <li>
              Solicitar o <strong>Acesso</strong> aos seus dados pessoais armazenados;
            </li>
            <li>
              Exigir a <strong>Retificação</strong> de dados incorretos ou desatualizados;
            </li>
            <li>
              Pedir o <strong>Apagamento</strong> dos seus dados (&quot;Direito a ser
              Esquecido&quot;);
            </li>
            <li>
              Solicitar a <strong>Limitação</strong> ou <strong>Oposição</strong> ao tratamento;
            </li>
            <li>
              Pedir a <strong>Portabilidade</strong> dos seus dados em formato estruturado
              (JSON/CSV);
            </li>
            <li>
              Apresentar reclamação junto da autoridade de controlo em Portugal:{' '}
              <strong>CNPD — Comissão Nacional de Proteção de Dados</strong> (www.cnpd.pt).
            </li>
          </ul>
        </section>


        <section id="contacto" className="public-document__contact" data-skip-scroll-reveal>
          <div>
            <h2>Dúvidas sobre a Privacidade?</h2>
            <p>
              A nossa equipa de conformidade responde no prazo máximo de 48 horas úteis.
            </p>
          </div>
          <Link
            to="/ajuda"
            className="public-document__contact-link"
          >
            <Mail aria-hidden="true" />
            <span>Contactar Suporte</span>
          </Link>
        </section>
      </DocumentoPublico>
    </>
  );
};

export default PaginaPoliticaPrivacidade;
