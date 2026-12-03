DROP VIEW consulta_utilizadores;
DROP VIEW consulta_perfis;
DROP VIEW consulta_espacos;
DROP VIEW consulta_categorias;
DROP VIEW consulta_certificados;
DROP VIEW consulta_cursos;
DROP VIEW consulta_aulas;
DROP VIEW consulta_questionarios;
DROP VIEW consulta_tentativas_questionario;
DROP VIEW consulta_tokens_recuperacao;
DROP VIEW users;
DROP VIEW profiles;
DROP VIEW spaces;
DROP VIEW categories;
DROP VIEW certificates;
DROP VIEW courses;
DROP VIEW lessons;
DROP VIEW quizzes;
DROP VIEW quiz_attempts;
DROP VIEW password_reset_tokens;

DROP TABLE denuncias;
DROP TABLE tentativas_quiz;
DROP TABLE tokens_recuperacao_palavra_passe;

ALTER TABLE perfis
  DROP COLUMN mostrar_sequencia,
  DROP COLUMN mostrar_classificacao,
  DROP COLUMN mostrar_insignias,
  DROP COLUMN posicao_banner;

ALTER TABLE espacos
  DROP COLUMN posicao_banner;

ALTER TABLE categorias
  DROP COLUMN descricao,
  DROP COLUMN icone;

ALTER TABLE certificados
  DROP COLUMN pontuacao;

ALTER TABLE cursos
  DROP COLUMN destaque;

ALTER TABLE aulas
  DROP COLUMN recompensa_xp;

ALTER TABLE questionarios
  DROP COLUMN recompensa_xp;

ALTER TABLE aulas ADD CONSTRAINT aulas_medidas_validas
  CHECK (duracao_minutos >= 0 AND indice_ordem >= 0);

ALTER TABLE questionarios ADD CONSTRAINT questionarios_pontuacao_valida
  CHECK (pontuacao_aprovacao BETWEEN 0 AND 100);

CREATE OR REPLACE FUNCTION nexo_guardar_questionario(aula text, definicao jsonb)
RETURNS void LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE
  questionario text;
  pergunta record;
  chave_pergunta text;
BEGIN
  INSERT INTO questionarios (id, id_aula, titulo, descricao, pontuacao_aprovacao)
  SELECT 'quiz-' || aula, aula, COALESCE(NULLIF(definicao->>'title', ''), a.titulo),
    definicao->>'description',
    GREATEST(1, LEAST(100, COALESCE(NULLIF(COALESCE(definicao->>'pontuacaoAprovacao', definicao->>'passingScore'), '')::integer, q.pontuacao_aprovacao, 70)))
  FROM aulas a LEFT JOIN questionarios q ON q.id_aula = a.id
  WHERE a.id = aula
  ON CONFLICT (id_aula) DO UPDATE SET titulo = excluded.titulo, descricao = excluded.descricao,
    pontuacao_aprovacao = excluded.pontuacao_aprovacao
  RETURNING id INTO STRICT questionario;

  DELETE FROM perguntas_quiz WHERE id_questionario = questionario;
  FOR pergunta IN
    SELECT p.item, p.ordem
    FROM jsonb_array_elements(CASE WHEN jsonb_typeof(definicao->'questions') = 'array'
      THEN definicao->'questions' ELSE '[]'::jsonb END) WITH ORDINALITY p(item, ordem)
  LOOP
    chave_pergunta := COALESCE(NULLIF(pergunta.item->>'id', ''), 'q-' || (pergunta.ordem - 1));
    INSERT INTO perguntas_quiz
      (id_questionario, chave, ordem, tipo, pergunta, pontos, explicacao, resposta_esperada, modo_correcao, minimo_palavras)
    VALUES (questionario, chave_pergunta, pergunta.ordem, COALESCE(pergunta.item->>'type', 'single'),
      COALESCE(pergunta.item->>'question', 'Questão ' || pergunta.ordem),
      GREATEST(1, LEAST(100, COALESCE(NULLIF(pergunta.item->>'points', '')::integer, 10))),
      pergunta.item->>'explanation', pergunta.item->>'expectedAnswer',
      pergunta.item->>'gradingMode', NULLIF(pergunta.item->>'minWords', '')::integer);

    INSERT INTO pergunta_opcoes (id_questionario, chave_pergunta, chave, ordem, texto, correta)
    SELECT questionario, chave_pergunta,
      COALESCE(NULLIF(opcao.item->>'id', ''), 'opt-' || (pergunta.ordem - 1) || '-' || (opcao.ordem - 1)),
      opcao.ordem, COALESCE(opcao.item->>'text', opcao.item #>> '{}'),
      CASE WHEN jsonb_typeof(opcao.item) = 'string'
        THEN opcao.ordem - 1 = COALESCE((pergunta.item->>'indiceOpcaoCorreta')::integer, -1)
        ELSE COALESCE(opcao.item->'isCorrect' = 'true'::jsonb, false)
      END
    FROM jsonb_array_elements(CASE WHEN jsonb_typeof(pergunta.item->'options') = 'array'
      THEN pergunta.item->'options' ELSE '[]'::jsonb END) WITH ORDINALITY opcao(item, ordem);

    INSERT INTO pergunta_palavras_chave (id_questionario, chave_pergunta, ordem, palavra)
    SELECT questionario, chave_pergunta, chave.ordem, chave.item
    FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(pergunta.item->'keywords') = 'array'
      THEN pergunta.item->'keywords' ELSE '[]'::jsonb END) WITH ORDINALITY chave(item, ordem);
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION nexo_questionario_aula(aula text) RETURNS jsonb
LANGUAGE sql STABLE SET search_path FROM CURRENT AS $$
  SELECT jsonb_strip_nulls(jsonb_build_object(
    'id', q.id, 'title', q.titulo, 'description', q.descricao,
    'pontuacaoAprovacao', q.pontuacao_aprovacao,
    'questions', COALESCE((
      SELECT jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'id', p.chave, 'type', p.tipo, 'question', p.pergunta, 'points', p.pontos,
        'explanation', p.explicacao, 'expectedAnswer', p.resposta_esperada, 'gradingMode', p.modo_correcao,
        'minWords', p.minimo_palavras,
        'options', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', o.chave, 'text', o.texto, 'isCorrect', o.correta) ORDER BY o.ordem)
          FROM pergunta_opcoes o WHERE (o.id_questionario, o.chave_pergunta) = (p.id_questionario, p.chave)), '[]'::jsonb),
        'keywords', (SELECT jsonb_agg(k.palavra ORDER BY k.ordem) FROM pergunta_palavras_chave k
          WHERE (k.id_questionario, k.chave_pergunta) = (p.id_questionario, p.chave))
      )) ORDER BY p.ordem)
      FROM perguntas_quiz p WHERE p.id_questionario = q.id
    ), '[]'::jsonb)
  )) FROM questionarios q WHERE q.id_aula = aula;
$$;

CREATE VIEW users AS
 SELECT id,
    email,
    nome_utilizador AS username,
    hash_palavra_passe AS "passwordHash",
    nome AS name,
    papel AS role,
    url_avatar AS "avatarUrl",
    biografia AS bio,
    localizacao AS location,
    esta_suspenso::integer AS "isSuspended",
    criado_em AS "createdAt",
    atualizado_em AS "updatedAt",
    papel = 'CREATOR'::text OR papel = 'ADMIN'::text AND admin_formador AS "isTeacher"
   FROM utilizadores;

CREATE VIEW consulta_utilizadores AS
 SELECT id,
    email,
    username,
    "passwordHash" AS "hashPalavraPasse",
    name,
    role,
    "avatarUrl" AS "urlAvatar",
    bio,
    location,
    "isSuspended" AS "estaSuspenso",
    "createdAt" AS "criadoEm",
    "updatedAt" AS "atualizadoEm",
    "isTeacher" AS "eFormador"
   FROM users;

CREATE VIEW profiles AS
 SELECT id,
    id_utilizador AS "userId",
    titulo_perfil AS headline,
    ( SELECT link.url
           FROM perfil_ligacoes link
          WHERE link.id_utilizador = perfis.id_utilizador AND link.rede = 'website'::text) AS website,
    ( SELECT link.url
           FROM perfil_ligacoes link
          WHERE link.id_utilizador = perfis.id_utilizador AND link.rede = 'github'::text) AS github,
    ( SELECT link.url
           FROM perfil_ligacoes link
          WHERE link.id_utilizador = perfis.id_utilizador AND link.rede = 'linkedin'::text) AS linkedin,
    url_banner AS "bannerUrl",
    e_publico::integer AS "isPublic",
    mostrar_biografia::integer AS "showBio",
    mostrar_localizacao::integer AS "showLocation",
    mostrar_redes_sociais::integer AS "showSocials",
    mostrar_cursos::integer AS "showCourses",
    preferencia_tema AS "themePreference"
   FROM perfis;

CREATE VIEW consulta_perfis AS
 SELECT id,
    "userId" AS "idUtilizador",
    headline,
    website,
    github,
    linkedin,
    "bannerUrl" AS "urlCapa",
    "isPublic" AS "ePublico",
    "showBio" AS "mostrarBiografia",
    "showLocation" AS "mostrarLocalizacao",
    "showSocials" AS "mostrarRedesSociais",
    "showCourses" AS "mostrarCursos",
    "themePreference" AS "preferenciaTema"
   FROM profiles;

CREATE VIEW spaces AS
 SELECT id,
    nome AS name,
    slug,
    descricao AS description,
    url_icone AS "iconUrl",
    url_banner AS "bannerUrl",
    e_privado::integer AS "isPrivate",
    categoria AS category,
    id_proprietario AS "ownerId",
    ( SELECT count(*)::integer AS count
           FROM membros_espacos membro
          WHERE membro.id_espaco = espacos.id) AS "memberCount",
    criado_em AS "createdAt"
   FROM espacos;

CREATE VIEW consulta_espacos AS
 SELECT id,
    name,
    slug,
    description,
    "iconUrl" AS "urlIcone",
    "bannerUrl" AS "urlCapa",
    "isPrivate" AS "ePrivado",
    category,
    "ownerId" AS "idProprietario",
    "memberCount" AS "totalMembros",
    "createdAt" AS "criadoEm"
   FROM spaces;

CREATE VIEW categories AS
 SELECT id,
    nome AS name,
    slug
   FROM categorias;

CREATE VIEW consulta_categorias AS
 SELECT id,
    name,
    slug
   FROM categories;

CREATE VIEW certificates AS
 SELECT id,
    id_utilizador AS "userId",
    id_curso AS "courseId",
    nome_destinatario AS "recipientName",
    titulo_curso AS "courseTitle",
    id_credencial AS "credentialId",
    emitido_em AS "issuedAt"
   FROM certificados;

CREATE VIEW consulta_certificados AS
 SELECT id,
    "userId" AS "idUtilizador",
    "courseId" AS "idCurso",
    "recipientName" AS "nomeDestinatario",
    "courseTitle" AS "tituloCurso",
    "credentialId" AS "idCredencial",
    "issuedAt" AS "emitidoEm"
   FROM certificates;

CREATE VIEW courses AS
 SELECT id,
    titulo AS title,
    slug,
    descricao AS description,
    categoria AS category,
    dificuldade AS difficulty,
    url_miniatura AS "thumbnailUrl",
    posicao_miniatura AS "thumbnailPosition",
    url_banner AS "bannerUrl",
    posicao_banner AS "bannerPosition",
    preco AS price,
    (preco = 0::numeric)::integer AS "isFree",
    e_publicado::integer AS "isPublished",
    estado_aprovacao AS "approvalStatus",
    notas_admin AS "adminNotes",
    submetido_para_revisao_em AS "submittedForReviewAt",
    revisto_em AS "reviewedAt",
    duracao_horas AS "durationHours",
    idioma AS language,
    id_criador AS "creatorId",
    id_espaco AS "spaceId",
    modo_chamada_padrao AS "defaultCallMode",
    permitir_partilha_ecra_aluno::integer AS "allowStudentScreenShare",
    permitir_camara_aluno::integer AS "allowStudentCamera",
    nexo_textos_curso(id, 'objetivo'::text) AS "learningOutcomes",
    nexo_textos_curso(id, 'requisito'::text) AS requirements,
    nexo_documentos_curso(id) AS documents,
    criado_em AS "createdAt",
    atualizado_em AS "updatedAt"
   FROM cursos;

CREATE VIEW consulta_cursos AS
 SELECT id,
    titulo AS title,
    slug,
    descricao AS description,
    categoria AS category,
    dificuldade AS difficulty,
    url_miniatura AS "urlMiniatura",
    posicao_miniatura AS "thumbnailPosition",
    url_banner AS "urlCapa",
    posicao_banner AS "posicaoCapa",
    preco AS price,
    (preco = 0::numeric)::integer AS "eGratuito",
    e_publicado::integer AS "estaPublicado",
    estado_aprovacao AS "estadoAprovacao",
    notas_admin AS "notasAdministracao",
    submetido_para_revisao_em AS "submetidoParaRevisaoEm",
    revisto_em AS "revistoEm",
    duracao_horas AS "duracaoHoras",
    idioma AS language,
    id_criador AS "idFormador",
    id_espaco AS "idEspaco",
    modo_chamada_padrao AS "modoChamadaPredefinido",
    permitir_partilha_ecra_aluno::integer AS "permitirPartilhaEcraAluno",
    permitir_camara_aluno::integer AS "permitirCamaraAluno",
    nexo_textos_curso(id, 'objetivo'::text) AS "learningOutcomes",
    nexo_textos_curso(id, 'requisito'::text) AS requirements,
    nexo_documentos_curso(id) AS documents,
    criado_em AS "criadoEm",
    atualizado_em AS "atualizadoEm",
    modo_progressao AS "modoProgressao"
   FROM cursos;

CREATE VIEW lessons AS
 SELECT id,
    id_modulo AS "moduleId",
    titulo AS title,
    tipo AS type,
        CASE
            WHEN tipo = 'quiz'::text THEN nexo_questionario_aula(id)::text
            ELSE conteudo
        END AS content,
    url_video AS "videoUrl",
    duracao_minutos AS "durationMin",
    indice_ordem AS "orderIndex"
   FROM aulas;

CREATE VIEW consulta_aulas AS
 SELECT id,
    "moduleId" AS "idModulo",
    title,
    type,
    content,
    "videoUrl" AS "urlVideo",
    "durationMin" AS "duracaoMinutos",
    "orderIndex" AS "indiceOrdem"
   FROM lessons;

CREATE VIEW quizzes AS
 SELECT id,
    id_aula AS "lessonId",
    titulo AS title,
    descricao AS description,
    pontuacao_aprovacao AS "passingScore"
   FROM questionarios;

CREATE VIEW consulta_questionarios AS
 SELECT id,
    "lessonId" AS "idAula",
    title,
    description,
    "passingScore" AS "pontuacaoAprovacao"
   FROM quizzes;
