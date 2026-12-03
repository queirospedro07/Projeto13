CREATE FUNCTION nexo_garantir_categoria(chave text) RETURNS text
LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE
  categoria text := COALESCE(NULLIF(btrim(chave), ''), 'other');
BEGIN
  IF NOT EXISTS (SELECT 1 FROM categorias WHERE slug = categoria) THEN
    INSERT INTO categorias (id, nome, slug)
    VALUES ('categoria-' || md5(categoria), categoria, categoria)
    ON CONFLICT DO NOTHING;
    IF NOT EXISTS (SELECT 1 FROM categorias WHERE slug = categoria) THEN
      INSERT INTO categorias (id, nome, slug)
      VALUES ('categoria-' || md5(categoria), 'Categoria ' || md5(categoria), categoria)
      ON CONFLICT (slug) DO NOTHING;
    END IF;
  END IF;
  RETURN categoria;
END;
$$;

INSERT INTO categorias (id, nome, slug)
VALUES ('categoria-other', 'Outras áreas', 'other'),
       ('categoria-programming', 'Programação', 'programming'),
       ('categoria-design', 'Design', 'design'),
       ('categoria-data', 'Dados e bases de dados', 'data'),
       ('categoria-ai', 'Inteligência artificial', 'ai')
ON CONFLICT DO NOTHING;

UPDATE cursos SET categoria = nexo_garantir_categoria(categoria);
UPDATE espacos SET categoria = nexo_garantir_categoria(categoria);

ALTER TABLE cursos ADD CONSTRAINT cursos_categoria_fk FOREIGN KEY (categoria) REFERENCES categorias(slug);
ALTER TABLE espacos ADD CONSTRAINT espacos_categoria_fk FOREIGN KEY (categoria) REFERENCES categorias(slug);

CREATE FUNCTION nexo_associar_categoria()
RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
  NEW.categoria := nexo_garantir_categoria(NEW.categoria);
  RETURN NEW;
END;
$$;

CREATE TRIGGER cursos_categoria_valida BEFORE INSERT OR UPDATE OF categoria ON cursos
FOR EACH ROW EXECUTE FUNCTION nexo_associar_categoria();
CREATE TRIGGER espacos_categoria_valida BEFORE INSERT OR UPDATE OF categoria ON espacos
FOR EACH ROW EXECUTE FUNCTION nexo_associar_categoria();

CREATE FUNCTION nexo_percentagem_calculada(inscricao text, curso text) RETURNS numeric
LANGUAGE sql STABLE SET search_path FROM CURRENT AS $$
  SELECT CASE WHEN count(*) = 0 THEN 0
    WHEN count(p.id) = count(*) THEN 100
    ELSE LEAST(99, round(100.0 * count(p.id) / count(*)))
  END
  FROM modulos_curso m JOIN aulas a ON a.id_modulo = m.id
  LEFT JOIN progresso_aulas p ON p.id_aula = a.id AND p.id_inscricao = inscricao AND p.concluido
  WHERE m.id_curso = curso;
$$;

CREATE TABLE inscricao_progresso_importado (
  id_inscricao text PRIMARY KEY REFERENCES inscricoes(id) ON DELETE CASCADE,
  percentagem numeric NOT NULL CHECK (percentagem BETWEEN 0 AND 100)
);

INSERT INTO inscricao_progresso_importado (id_inscricao, percentagem)
SELECT id, percentagem_progresso FROM inscricoes
WHERE percentagem_progresso <> nexo_percentagem_calculada(id, id_curso);

DROP VIEW consulta_inscricoes;
DROP VIEW enrollments;
DROP VIEW consulta_cursos;
DROP VIEW courses;
DROP VIEW consulta_canais;
DROP VIEW channels;

ALTER TABLE inscricoes DROP COLUMN percentagem_progresso;
ALTER TABLE cursos DROP COLUMN e_gratuito;
UPDATE canais SET tipo = 'voice' WHERE e_voz AND tipo <> 'voice';
ALTER TABLE canais DROP COLUMN e_voz;
ALTER TABLE canais ADD CONSTRAINT canais_tipo_valido
  CHECK (tipo IN ('text', 'voice', 'announcement', 'qa', 'project', 'showcase'));
ALTER TABLE canais ADD CONSTRAINT canais_ordem_valida CHECK (indice_ordem >= 0);
ALTER TABLE simulacoes_pagamento ALTER COLUMN moeda TYPE varchar(3),
  ADD CONSTRAINT simulacoes_pagamento_moeda_valida CHECK (moeda ~ '^[A-Z]{3}$');

CREATE FUNCTION nexo_verificar_curso_da_aula()
RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE
  curso text;
  aula text;
BEGIN
  IF TG_TABLE_NAME = 'inscricoes' THEN
    curso := NEW.id_curso;
    aula := NEW.id_ultima_aula;
  ELSE
    SELECT id_curso INTO curso FROM inscricoes WHERE id = NEW.id_inscricao;
    aula := NEW.id_aula;
  END IF;
  IF aula IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM aulas a JOIN modulos_curso m ON m.id = a.id_modulo
    WHERE a.id = aula AND m.id_curso = curso
  ) THEN
    RAISE EXCEPTION 'A aula não pertence ao curso da inscrição.' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER progresso_aula_no_curso BEFORE INSERT OR UPDATE OF id_inscricao, id_aula ON progresso_aulas
FOR EACH ROW EXECUTE FUNCTION nexo_verificar_curso_da_aula();
CREATE TRIGGER inscricao_ultima_aula_no_curso BEFORE INSERT OR UPDATE OF id_curso, id_ultima_aula ON inscricoes
FOR EACH ROW EXECUTE FUNCTION nexo_verificar_curso_da_aula();

DO $validar_progresso$
BEGIN
  IF EXISTS (
    SELECT 1 FROM inscricoes i JOIN aulas a ON a.id = i.id_ultima_aula
    JOIN modulos_curso m ON m.id = a.id_modulo WHERE m.id_curso <> i.id_curso
  ) OR EXISTS (
    SELECT 1 FROM progresso_aulas p JOIN inscricoes i ON i.id = p.id_inscricao
    JOIN aulas a ON a.id = p.id_aula JOIN modulos_curso m ON m.id = a.id_modulo
    WHERE m.id_curso <> i.id_curso
  ) THEN
    RAISE EXCEPTION 'Há registos de progresso associados a aulas de outro curso.';
  END IF;
END;
$validar_progresso$;

CREATE OR REPLACE VIEW courses AS
    SELECT
      id, titulo AS title, slug, descricao AS description, categoria AS category,
      dificuldade AS difficulty, url_miniatura AS "thumbnailUrl", posicao_miniatura AS "thumbnailPosition",
      url_banner AS "bannerUrl", posicao_banner AS "bannerPosition", preco AS price, (preco = 0)::integer AS "isFree",
      e_publicado::integer AS "isPublished", estado_aprovacao AS "approvalStatus", notas_admin AS "adminNotes",
      submetido_para_revisao_em AS "submittedForReviewAt", revisto_em AS "reviewedAt",
      destaque::integer AS featured, duracao_horas AS "durationHours", idioma AS language,
      id_criador AS "creatorId", id_espaco AS "spaceId", modo_chamada_padrao AS "defaultCallMode",
      permitir_partilha_ecra_aluno::integer AS "allowStudentScreenShare", permitir_camara_aluno::integer AS "allowStudentCamera",
      nexo_textos_curso(id, 'objetivo') AS "learningOutcomes", nexo_textos_curso(id, 'requisito') AS requirements, nexo_documentos_curso(id) AS documents,
      criado_em AS "createdAt", atualizado_em AS "updatedAt"
    FROM cursos;

CREATE OR REPLACE VIEW consulta_cursos AS
SELECT id, titulo AS title, slug, descricao AS description, categoria AS category,
  dificuldade AS difficulty, url_miniatura AS "urlMiniatura",
  posicao_miniatura AS "thumbnailPosition", url_banner AS "urlCapa",
  posicao_banner AS "posicaoCapa", preco AS price, (preco = 0)::integer AS "eGratuito",
  e_publicado::integer AS "estaPublicado", estado_aprovacao AS "estadoAprovacao",
  notas_admin AS "notasAdministracao", submetido_para_revisao_em AS "submetidoParaRevisaoEm",
  revisto_em AS "revistoEm", destaque::integer AS featured, duracao_horas AS "duracaoHoras",
  idioma AS language, id_criador AS "idFormador", id_espaco AS "idEspaco",
  modo_chamada_padrao AS "modoChamadaPredefinido",
  permitir_partilha_ecra_aluno::integer AS "permitirPartilhaEcraAluno", permitir_camara_aluno::integer AS "permitirCamaraAluno",
  nexo_textos_curso(id, 'objetivo') AS "learningOutcomes", nexo_textos_curso(id, 'requisito') AS requirements, nexo_documentos_curso(id) AS documents,
  criado_em AS "criadoEm", atualizado_em AS "atualizadoEm", modo_progressao AS "modoProgressao"
FROM cursos;

CREATE OR REPLACE VIEW enrollments AS
    SELECT
      id, id_utilizador AS "userId", id_curso AS "courseId", inscrito_em AS "enrolledAt",
      concluido_em AS "completedAt", COALESCE((SELECT importado.percentagem FROM inscricao_progresso_importado importado WHERE importado.id_inscricao = inscricoes.id), nexo_percentagem_calculada(id, id_curso)) AS "progressPercent",
      id_ultima_aula AS "lastLessonId", esta_oculto::integer AS "isHidden"
    FROM inscricoes;

CREATE OR REPLACE VIEW consulta_inscricoes AS SELECT "id", "userId" AS "idUtilizador", "courseId" AS "idCurso", "enrolledAt" AS "inscritoEm", "completedAt" AS "concluidoEm", "progressPercent" AS "percentagemProgresso", "lastLessonId" AS "idUltimaAula", "isHidden" AS "estaOculto" FROM enrollments;

CREATE OR REPLACE VIEW channels AS
    SELECT
      id, id_espaco AS "spaceId", nome AS name, tipo AS type, topico AS topic,
      indice_ordem AS "orderIndex", (tipo = 'voice')::integer AS "isVoice", esta_bloqueado::integer AS "isLocked",
      modo_acesso AS "accessMode", modo_voz AS "voiceMode", questao_orientadora AS "guidingQuestion",
      diretrizes AS guidelines
    FROM canais;

CREATE OR REPLACE VIEW consulta_canais AS SELECT "id", "spaceId" AS "idEspaco", "name", "type", "topic", "orderIndex" AS "indiceOrdem", "isVoice" AS "eVoz", "isLocked" AS "estaBloqueado", "accessMode" AS "modoAcesso", "voiceMode" AS "modoVoz", "guidingQuestion" AS "perguntaOrientadora", "guidelines" FROM channels;
