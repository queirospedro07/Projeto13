DROP VIEW consulta_perguntas_questionario;
DROP VIEW quiz_questions;
DROP VIEW consulta_aulas;
DROP VIEW lessons;

ALTER TABLE perguntas_quiz RENAME TO perguntas_quiz_legado;
ALTER TABLE perguntas_quiz_legado RENAME CONSTRAINT perguntas_quiz_pkey TO perguntas_quiz_legado_pkey;

CREATE TABLE perguntas_quiz (
  id_questionario text NOT NULL REFERENCES questionarios(id) ON DELETE CASCADE,
  chave text NOT NULL,
  ordem integer NOT NULL CHECK (ordem > 0),
  tipo text NOT NULL CHECK (tipo IN ('single', 'multiple', 'open-ended', 'true-false')),
  pergunta text NOT NULL,
  pontos smallint NOT NULL CHECK (pontos BETWEEN 1 AND 100),
  explicacao text,
  resposta_esperada text,
  modo_correcao text CHECK (modo_correcao IN ('auto', 'teacher')),
  minimo_palavras integer CHECK (minimo_palavras >= 0),
  PRIMARY KEY (id_questionario, chave),
  UNIQUE (id_questionario, ordem)
);

CREATE TABLE pergunta_opcoes (
  id_questionario text NOT NULL,
  chave_pergunta text NOT NULL,
  chave text NOT NULL,
  ordem integer NOT NULL CHECK (ordem > 0),
  texto text NOT NULL,
  correta boolean NOT NULL DEFAULT false,
  PRIMARY KEY (id_questionario, chave_pergunta, chave),
  UNIQUE (id_questionario, chave_pergunta, ordem),
  FOREIGN KEY (id_questionario, chave_pergunta) REFERENCES perguntas_quiz ON DELETE CASCADE
);

CREATE TABLE pergunta_palavras_chave (
  id_questionario text NOT NULL,
  chave_pergunta text NOT NULL,
  ordem integer NOT NULL CHECK (ordem > 0),
  palavra text NOT NULL,
  PRIMARY KEY (id_questionario, chave_pergunta, ordem),
  FOREIGN KEY (id_questionario, chave_pergunta) REFERENCES perguntas_quiz ON DELETE CASCADE
);

CREATE FUNCTION nexo_guardar_questionario(aula text, definicao jsonb)
RETURNS void LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE
  questionario text;
  pergunta record;
  chave_pergunta text;
BEGIN
  INSERT INTO questionarios (id, id_aula, titulo, descricao, pontuacao_aprovacao, recompensa_xp)
  SELECT 'quiz-' || aula, aula, COALESCE(NULLIF(definicao->>'title', ''), a.titulo),
    definicao->>'description',
    GREATEST(1, LEAST(100, COALESCE(NULLIF(COALESCE(definicao->>'pontuacaoAprovacao', definicao->>'passingScore'), '')::integer, q.pontuacao_aprovacao, 70))),
    COALESCE(NULLIF(COALESCE(definicao->>'recompensaExperiencia', definicao->>'xpReward'), '')::integer, q.recompensa_xp, 50)
  FROM aulas a LEFT JOIN questionarios q ON q.id_aula = a.id
  WHERE a.id = aula
  ON CONFLICT (id_aula) DO UPDATE SET titulo = excluded.titulo, descricao = excluded.descricao,
    pontuacao_aprovacao = excluded.pontuacao_aprovacao, recompensa_xp = excluded.recompensa_xp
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

DO $migrar_questionarios$
DECLARE
  aula record;
  conteudo jsonb;
  legado jsonb;
BEGIN
  FOR aula IN
    SELECT a.id, a.conteudo, q.id AS id_questionario, q.titulo, q.descricao, q.pontuacao_aprovacao, q.recompensa_xp
    FROM aulas a LEFT JOIN questionarios q ON q.id_aula = a.id
    WHERE a.tipo = 'quiz' OR q.id IS NOT NULL
  LOOP
    conteudo := NULL;
    IF aula.conteudo IS NOT NULL AND left(btrim(aula.conteudo), 1) = '{' THEN
      conteudo := aula.conteudo::jsonb;
    END IF;
    IF (CASE WHEN jsonb_typeof(conteudo->'questions') = 'array'
       THEN jsonb_array_length(conteudo->'questions') = 0 ELSE true END) THEN
      SELECT jsonb_agg(jsonb_build_object('id', p.id, 'question', p.pergunta, 'options', p.opcoes::jsonb,
        'indiceOpcaoCorreta', p.indice_opcao_correta, 'explanation', p.explicacao) ORDER BY p.indice_ordem, p.id)
      INTO legado
      FROM perguntas_quiz_legado p WHERE p.id_quiz = aula.id_questionario;
      conteudo := jsonb_build_object(
        'title', COALESCE(conteudo->>'title', aula.titulo),
        'description', COALESCE(conteudo->>'description', aula.descricao, CASE WHEN conteudo IS NULL THEN aula.conteudo END),
        'pontuacaoAprovacao', COALESCE(conteudo->>'pontuacaoAprovacao', aula.pontuacao_aprovacao::text),
        'recompensaExperiencia', COALESCE(conteudo->>'recompensaExperiencia', aula.recompensa_xp::text),
        'questions', COALESCE(legado, '[]'::jsonb)
      );
    END IF;
    PERFORM nexo_guardar_questionario(aula.id, conteudo);
  END LOOP;
END;
$migrar_questionarios$;

UPDATE aulas SET conteudo = NULL WHERE tipo = 'quiz';
ALTER TABLE aulas ADD CONSTRAINT aulas_questionario_sem_copia CHECK (tipo <> 'quiz' OR conteudo IS NULL);
DROP TABLE perguntas_quiz_legado;

CREATE FUNCTION nexo_questionario_aula(aula text) RETURNS jsonb
LANGUAGE sql STABLE SET search_path FROM CURRENT AS $$
  SELECT jsonb_strip_nulls(jsonb_build_object(
    'id', q.id, 'title', q.titulo, 'description', q.descricao,
    'pontuacaoAprovacao', q.pontuacao_aprovacao, 'recompensaExperiencia', q.recompensa_xp,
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

CREATE VIEW lessons AS
  SELECT id, id_modulo AS "moduleId", titulo AS title, tipo AS type,
    CASE WHEN tipo = 'quiz' THEN nexo_questionario_aula(id)::text ELSE conteudo END AS content,
    url_video AS "videoUrl", duracao_minutos AS "durationMin", indice_ordem AS "orderIndex",
    recompensa_xp AS "xpReward"
  FROM aulas;

CREATE VIEW consulta_aulas AS
  SELECT id, "moduleId" AS "idModulo", title, type, content, "videoUrl" AS "urlVideo",
    "durationMin" AS "duracaoMinutos", "orderIndex" AS "indiceOrdem", "xpReward" AS "recompensaExperiencia"
  FROM lessons;

CREATE VIEW quiz_questions AS
  SELECT p.chave AS id, p.id_questionario AS "quizId", p.pergunta AS question,
    COALESCE((SELECT jsonb_agg(o.texto ORDER BY o.ordem)::text FROM pergunta_opcoes o
      WHERE (o.id_questionario, o.chave_pergunta) = (p.id_questionario, p.chave)), '[]') AS options,
    COALESCE((SELECT min(o.ordem) - 1 FROM pergunta_opcoes o
      WHERE (o.id_questionario, o.chave_pergunta) = (p.id_questionario, p.chave) AND o.correta), -1) AS "correctOptionIndex",
    p.explicacao AS explanation, p.ordem - 1 AS "orderIndex"
  FROM perguntas_quiz p;

CREATE VIEW consulta_perguntas_questionario AS
  SELECT id, "quizId" AS "idQuestionario", question, options, "correctOptionIndex" AS "indiceOpcaoCorreta",
    explanation, "orderIndex" AS "indiceOrdem"
  FROM quiz_questions;
