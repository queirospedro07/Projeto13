CREATE TABLE curso_textos (
  id_curso text NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
  tipo text NOT NULL CHECK (tipo IN ('objetivo', 'requisito')),
  ordem integer NOT NULL CHECK (ordem > 0),
  texto text NOT NULL,
  PRIMARY KEY (id_curso, tipo, ordem)
);

CREATE TABLE curso_documentos (
  id_curso text NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
  ordem integer NOT NULL CHECK (ordem > 0),
  documento jsonb NOT NULL CHECK (jsonb_typeof(documento) = 'object'),
  PRIMARY KEY (id_curso, ordem)
);

CREATE FUNCTION nexo_lista_textos(entrada text) RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE STRICT AS $$
DECLARE
  dados jsonb;
BEGIN
  IF btrim(entrada) = '' THEN
    RETURN '[]'::jsonb;
  END IF;
  BEGIN
    dados := entrada::jsonb;
  EXCEPTION WHEN invalid_text_representation THEN
    RETURN jsonb_build_array(entrada);
  END;
  RETURN CASE WHEN jsonb_typeof(dados) = 'array' THEN dados ELSE jsonb_build_array(entrada) END;
END;
$$;

CREATE FUNCTION nexo_guardar_materiais_curso(curso text, objetivos text, requisitos text, documentos text)
RETURNS void LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
  IF objetivos IS NOT NULL THEN
    DELETE FROM curso_textos WHERE id_curso = curso AND tipo = 'objetivo';
    INSERT INTO curso_textos (id_curso, tipo, ordem, texto)
    SELECT curso, 'objetivo', item.ordem, item.texto
    FROM jsonb_array_elements_text(nexo_lista_textos(objetivos)) WITH ORDINALITY AS item(texto, ordem);
  END IF;
  IF requisitos IS NOT NULL THEN
    DELETE FROM curso_textos WHERE id_curso = curso AND tipo = 'requisito';
    INSERT INTO curso_textos (id_curso, tipo, ordem, texto)
    SELECT curso, 'requisito', item.ordem, item.texto
    FROM jsonb_array_elements_text(nexo_lista_textos(requisitos)) WITH ORDINALITY AS item(texto, ordem);
  END IF;
  IF documentos IS NOT NULL THEN
    DELETE FROM curso_documentos WHERE id_curso = curso;
    INSERT INTO curso_documentos (id_curso, ordem, documento)
    SELECT curso, item.ordem, item.documento
    FROM jsonb_array_elements(documentos::jsonb) WITH ORDINALITY AS item(documento, ordem);
  END IF;
END;
$$;

SELECT nexo_guardar_materiais_curso(id, resultados_aprendizagem, requisitos, NULLIF(btrim(documentos), ''))
FROM cursos
WHERE resultados_aprendizagem IS NOT NULL OR requisitos IS NOT NULL OR documentos IS NOT NULL;

CREATE FUNCTION nexo_textos_curso(curso text, tipo_texto text) RETURNS text
LANGUAGE sql STABLE SET search_path FROM CURRENT AS $$
  SELECT jsonb_agg(texto ORDER BY ordem)::text
  FROM curso_textos WHERE id_curso = curso AND tipo = tipo_texto;
$$;

CREATE FUNCTION nexo_documentos_curso(curso text) RETURNS text
LANGUAGE sql STABLE SET search_path FROM CURRENT AS $$
  SELECT jsonb_agg(documento ORDER BY ordem)::text
  FROM curso_documentos WHERE id_curso = curso;
$$;

CREATE TABLE perfil_ligacoes (
  id_utilizador text NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  rede text NOT NULL CHECK (rede IN ('website', 'github', 'linkedin', 'instagram', 'twitter', 'youtube', 'tiktok', 'twitch', 'discord', 'facebook')),
  url text NOT NULL CHECK (char_length(btrim(url)) > 0),
  PRIMARY KEY (id_utilizador, rede)
);

INSERT INTO perfil_ligacoes (id_utilizador, rede, url)
SELECT p.id_utilizador, l.rede, l.url
FROM perfis p
CROSS JOIN LATERAL (VALUES ('website', p.website), ('github', p.github), ('twitter', p.twitter), ('linkedin', p.linkedin)) l(rede, url)
WHERE btrim(l.url) <> '';

INSERT INTO perfil_ligacoes (id_utilizador, rede, url)
SELECT p.id_utilizador, l.key, l.value
FROM ligacoes_sociais_perfil p
CROSS JOIN LATERAL jsonb_each_text(p.ligacoes::jsonb) l
WHERE btrim(l.value) <> ''
ON CONFLICT (id_utilizador, rede) DO UPDATE SET url = excluded.url;

CREATE TABLE mensagem_anexos (
  id_mensagem text NOT NULL REFERENCES mensagens(id) ON DELETE CASCADE,
  ordem integer NOT NULL CHECK (ordem > 0),
  anexo jsonb NOT NULL,
  PRIMARY KEY (id_mensagem, ordem)
);

INSERT INTO mensagem_anexos (id_mensagem, ordem, anexo)
SELECT m.id, a.ordem, a.anexo
FROM mensagens m
CROSS JOIN LATERAL jsonb_array_elements(NULLIF(btrim(m.anexos), '')::jsonb) WITH ORDINALITY a(anexo, ordem);

DROP VIEW consulta_cursos;
DROP VIEW courses;
DROP VIEW consulta_perfis;
DROP VIEW profiles;
DROP VIEW consulta_mensagens;
DROP VIEW messages;
DROP VIEW consulta_espacos;
DROP VIEW spaces;

ALTER TABLE cursos DROP COLUMN resultados_aprendizagem, DROP COLUMN requisitos, DROP COLUMN documentos;
ALTER TABLE perfis DROP COLUMN website, DROP COLUMN github, DROP COLUMN twitter, DROP COLUMN linkedin;
DROP TABLE ligacoes_sociais_perfil;
ALTER TABLE mensagens DROP COLUMN anexos;
ALTER TABLE espacos DROP COLUMN total_membros;

CREATE OR REPLACE VIEW courses AS
    SELECT
      id, titulo AS title, slug, descricao AS description, categoria AS category,
      dificuldade AS difficulty, url_miniatura AS "thumbnailUrl", posicao_miniatura AS "thumbnailPosition",
      url_banner AS "bannerUrl", posicao_banner AS "bannerPosition", preco AS price, e_gratuito::integer AS "isFree",
      e_publicado::integer AS "isPublished", estado_aprovacao AS "approvalStatus", notas_admin AS "adminNotes",
      submetido_para_revisao_em AS "submittedForReviewAt", revisto_em AS "reviewedAt",
      destaque::integer AS featured, duracao_horas AS "durationHours", idioma AS language,
      id_criador AS "creatorId", id_espaco AS "spaceId", modo_chamada_padrao AS "defaultCallMode",
      permitir_partilha_ecra_aluno::integer AS "allowStudentScreenShare", permitir_camara_aluno::integer AS "allowStudentCamera",
      nexo_textos_curso(id, 'objetivo') AS "learningOutcomes", nexo_textos_curso(id, 'requisito') AS requirements, nexo_documentos_curso(id) AS documents,
      criado_em AS "createdAt", atualizado_em AS "updatedAt"
    FROM cursos;

CREATE OR REPLACE VIEW profiles AS
    SELECT
      id, id_utilizador AS "userId", titulo_perfil AS headline, (SELECT link.url FROM perfil_ligacoes link WHERE link.id_utilizador = perfis.id_utilizador AND link.rede = 'website') AS website, (SELECT link.url FROM perfil_ligacoes link WHERE link.id_utilizador = perfis.id_utilizador AND link.rede = 'github') AS github, (SELECT link.url FROM perfil_ligacoes link WHERE link.id_utilizador = perfis.id_utilizador AND link.rede = 'linkedin') AS linkedin,
      url_banner AS "bannerUrl", posicao_banner AS "bannerPosition",
      e_publico::integer AS "isPublic", mostrar_sequencia::integer AS "showStreak", mostrar_classificacao::integer AS "showLeaderboard",
      mostrar_biografia::integer AS "showBio", mostrar_localizacao::integer AS "showLocation", mostrar_redes_sociais::integer AS "showSocials",
      mostrar_estatisticas::integer AS "showStats", mostrar_cursos::integer AS "showCourses", mostrar_insignias::integer AS "showBadges",
      preferencia_tema AS "themePreference"
    FROM perfis;

CREATE OR REPLACE VIEW messages AS
    SELECT
      id, id_canal AS "channelId", id_utilizador AS "userId", conteudo AS content,
      id_pai AS "parentId", (SELECT jsonb_agg(a.anexo ORDER BY a.ordem)::text FROM mensagem_anexos a WHERE a.id_mensagem = mensagens.id) AS attachments, esta_afixado::integer AS "isPinned",
      criado_em AS "createdAt", atualizado_em AS "updatedAt"
    FROM mensagens;

CREATE OR REPLACE VIEW spaces AS
    SELECT
      id, nome AS name, slug, descricao AS description, url_icone AS "iconUrl",
      url_banner AS "bannerUrl", posicao_banner AS "bannerPosition", e_privado::integer AS "isPrivate",
      categoria AS category, id_proprietario AS "ownerId", (SELECT count(*)::integer FROM membros_espacos membro WHERE membro.id_espaco = espacos.id) AS "memberCount",
      criado_em AS "createdAt"
    FROM espacos;

CREATE OR REPLACE VIEW consulta_cursos AS
SELECT id, titulo AS title, slug, descricao AS description, categoria AS category,
  dificuldade AS difficulty, url_miniatura AS "urlMiniatura",
  posicao_miniatura AS "thumbnailPosition", url_banner AS "urlCapa",
  posicao_banner AS "posicaoCapa", preco AS price, e_gratuito::integer AS "eGratuito",
  e_publicado::integer AS "estaPublicado", estado_aprovacao AS "estadoAprovacao",
  notas_admin AS "notasAdministracao", submetido_para_revisao_em AS "submetidoParaRevisaoEm",
  revisto_em AS "revistoEm", destaque::integer AS featured, duracao_horas AS "duracaoHoras",
  idioma AS language, id_criador AS "idFormador", id_espaco AS "idEspaco",
  modo_chamada_padrao AS "modoChamadaPredefinido",
  permitir_partilha_ecra_aluno::integer AS "permitirPartilhaEcraAluno", permitir_camara_aluno::integer AS "permitirCamaraAluno",
  nexo_textos_curso(id, 'objetivo') AS "learningOutcomes", nexo_textos_curso(id, 'requisito') AS requirements, nexo_documentos_curso(id) AS documents,
  criado_em AS "criadoEm", atualizado_em AS "atualizadoEm", modo_progressao AS "modoProgressao"
FROM cursos;

CREATE OR REPLACE VIEW consulta_perfis AS SELECT "id", "userId" AS "idUtilizador", "headline", "website", "github", "linkedin", "bannerUrl" AS "urlCapa", "bannerPosition" AS "posicaoCapa", "isPublic" AS "ePublico", "showStreak", "showLeaderboard", "showBio" AS "mostrarBiografia", "showLocation" AS "mostrarLocalizacao", "showSocials" AS "mostrarRedesSociais", "showStats" AS "mostrarEstatisticas", "showCourses" AS "mostrarCursos", "showBadges", "themePreference" AS "preferenciaTema" FROM profiles;

CREATE OR REPLACE VIEW consulta_mensagens AS SELECT "id", "channelId" AS "idCanal", "userId" AS "idUtilizador", "content", "parentId" AS "idPai", "attachments", "isPinned" AS "estaAfixada", "createdAt" AS "criadoEm", "updatedAt" AS "atualizadoEm" FROM messages;

CREATE OR REPLACE VIEW consulta_espacos AS SELECT "id", "name", "slug", "description", "iconUrl" AS "urlIcone", "bannerUrl" AS "urlCapa", "bannerPosition" AS "posicaoCapa", "isPrivate" AS "ePrivado", "category", "ownerId" AS "idProprietario", "memberCount" AS "totalMembros", "createdAt" AS "criadoEm" FROM spaces;
