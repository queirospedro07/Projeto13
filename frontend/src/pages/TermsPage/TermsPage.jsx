import { SEO } from '../../components/SEO';
import { DocumentoPublico } from '../../components/PublicPages/PublicPages';

const seccoes = [
  ['aceitacao', 'Aceitação dos termos'],
  ['conta', 'Registo de conta'],
  ['formadores', 'Conteúdo e formadores'],
  ['certificados', 'Certificados'],
  ['conduta', 'Código de conduta'],
  ['jurisdicao', 'Lei aplicável'],
];

export const TermosPagina = () => {
  return (
    <>
      <SEO
        title="Termos de Utilização — NEXO"
        description="Termos e Condições de Serviço da plataforma NEXO. Conheça as regras para alunos, formadores, emissão de certificados e conduta na comunidade."
        canonical="/termos"
      />

      <DocumentoPublico
        titulo="Termos e condições de utilização"
        descricao="Última atualização: 1 de outubro de 2026 • Válido para a República Portuguesa e Comunidade Europeia"
        seccoes={seccoes}
      >

        <section id="aceitacao" data-skip-scroll-reveal>
          <h2>1. Aceitação dos Termos</h2>
          <p>
            Ao aceder, registar conta ou utilizar qualquer funcionalidade da plataforma{' '}
            <strong>NEXO</strong>, o utilizador declara expressamente que leu, compreendeu e
            concorda na íntegra com os presentes Termos de Utilização e com a nossa Política de
            Privacidade.
          </p>
          <p>
            Caso não concorde com qualquer uma das disposições aqui estabelecidas, deverá
            abster-se imediatamente de utilizar a plataforma.
          </p>
        </section>


        <section id="conta" data-skip-scroll-reveal>
          <h2>2. Registo de Conta e Dever de Diligência</h2>
          <ul>
            <li>
              O utilizador é o único responsável pela veracidade, exatidão e atualização dos
              dados facultados no registo.
            </li>
            <li>
              As credenciais de acesso (nome de utilizador e palavra-passe) são estritamente
              pessoais e intransmissíveis.
            </li>
            <li>
              Qualquer atividade realizada através da sua conta presume-se efetuada pelo
              respetivo titular, salvo comunicação prévia e comprovada de quebra de segurança.
            </li>
          </ul>
        </section>


        <section id="formadores" data-skip-scroll-reveal>
          <h2>3. Criação de Conteúdo e Papel dos Formadores</h2>
          <p>
            Os formadores aprovados pela administração da NEXO dispõem de autorização para
            publicar cursos, módulos, aulas em vídeo, questionários e recursos didáticos,
            assumindo os seguintes compromissos:
          </p>
          <ul>
            <li>
              Garantir a total titularidade dos direitos de autor sobre todos os materiais
              carregados, não infringindo direitos de propriedade intelectual de terceiros.
            </li>
            <li>
              Manter o rigor científico, técnico e pedagógico dos conteúdos disponibilizados aos
              alunos.
            </li>
            <li>
              Respeitar as diretrizes de moderação, sendo vedada a inclusão de conteúdos de
              caráter ilícito, difamatório, fraudulento ou discriminatório.
            </li>
          </ul>
        </section>


        <section id="certificados" data-skip-scroll-reveal>
          <h2>4. Emissão de certificados</h2>
          <p>
            A emissão do Certificado Digital de Conclusão está sujeita ao cumprimento cumulativo
            dos critérios pedagógicos:
          </p>
          <ul>
            <li>Conclusão de todas as aulas do curso.</li>
            <li>
              Aprovação nos questionários de avaliação com a percentagem mínima fixada pelo
              formador.
            </li>
            <li>
              Aprovação nos projetos obrigatórios, quando previstos.
            </li>
          </ul>
          <p>O certificado tem um código de credencial e pode ser descarregado em PDF na conta do titular.</p>
        </section>


        <section id="conduta" data-skip-scroll-reveal>
          <h2>5. Código de Conduta nas Comunidades e Salas WebRTC</h2>
          <p>
            A NEXO promove um ambiente seguro, ético e colaborativo. É terminantemente proibido:
          </p>
          <ul>
            <li>
              Praticar qualquer ato de assédio, violência verbal ou discriminação em chamadas ou
              conversas;
            </li>
            <li>
              Gravar, reproduzir ou divulgar áudio ou vídeo de terceiros obtido nas salas de
              mentoria sem consentimento expresso;
            </li>
            <li>
              Distribuir código malicioso, efetuar engenharia reversa ou sobrecarregar a
              infraestrutura dos servidores.
            </li>
          </ul>
          <p>
            A violação das presentes regras confere à administração o direito de suspender ou
            cancelar imediatamente a conta do infrator, sem prejuízo de eventual procedimento
            judicial cabível.
          </p>
        </section>


        <section id="jurisdicao" data-skip-scroll-reveal>
          <h2>6. Lei Aplicável e Jurisdição</h2>
          <p>
            Os presentes Termos de Utilização regem-se exclusivamente pela lei portuguesa. Para
            a resolução de qualquer litígio emergente da interpretação ou execução deste
            contrato, é competente o Foro da Comarca de Lisboa, com expressa renúncia a qualquer
            outro.
          </p>
        </section>
      </DocumentoPublico>
    </>
  );
};

export default TermosPagina;
