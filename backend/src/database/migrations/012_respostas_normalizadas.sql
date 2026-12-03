CREATE TABLE respostas_questionario (
  id_submissao text NOT NULL REFERENCES submissoes_questionario(id) ON DELETE CASCADE,
  chave_pergunta text NOT NULL,
  resposta jsonb NOT NULL,
  PRIMARY KEY (id_submissao, chave_pergunta)
);

INSERT INTO respostas_questionario (id_submissao, chave_pergunta, resposta)
SELECT s.id, r.key, r.value
FROM submissoes_questionario s
CROSS JOIN LATERAL jsonb_each(s.respostas::jsonb) r;

ALTER TABLE submissoes_questionario ADD COLUMN numero_pendente smallint NOT NULL DEFAULT 0
  CHECK (numero_pendente >= 0);
UPDATE submissoes_questionario
SET numero_pendente = CASE WHEN pendente
  THEN GREATEST(1, COALESCE((resultado::jsonb->>'pendingTeacherReviewCount')::smallint, 1)) ELSE 0 END;

ALTER TABLE submissoes_questionario DROP COLUMN respostas, DROP COLUMN pendente;
ALTER TABLE submissoes_questionario ALTER COLUMN resultado TYPE jsonb
USING (resultado::jsonb - ARRAY['score', 'passed', 'pendingTeacherReviewCount']);
ALTER TABLE submissoes_questionario
  ADD CONSTRAINT submissoes_resultado_objeto CHECK (jsonb_typeof(resultado) = 'object'),
  ADD CONSTRAINT submissoes_aprovacao_final CHECK (NOT aprovado OR numero_pendente = 0);

CREATE INDEX submissoes_questionario_pendentes_idx ON submissoes_questionario (criado_em, id)
WHERE numero_pendente > 0;

CREATE VIEW consulta_submissoes_questionario AS
SELECT s.*,
  COALESCE((SELECT jsonb_object_agg(r.chave_pergunta, r.resposta)
    FROM respostas_questionario r WHERE r.id_submissao = s.id), '{}'::jsonb)::text AS respostas,
  (s.resultado || jsonb_build_object('score', s.nota, 'passed', s.aprovado,
      'pendingTeacherReviewCount', s.numero_pendente))::text AS resultado_completo
FROM submissoes_questionario s;
