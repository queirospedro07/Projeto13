ALTER TABLE curso_documentos
  ADD COLUMN referencia text,
  ADD COLUMN titulo text,
  ADD COLUMN nome_ficheiro text,
  ADD COLUMN tipo text,
  ADD COLUMN tamanho_bytes integer CHECK (tamanho_bytes >= 0),
  ADD COLUMN chave_localizador text CHECK (chave_localizador IN ('url', 'data')),
  ADD COLUMN url text,
  ADD COLUMN tipo_mime text,
  ADD COLUMN dados bytea,
  ADD COLUMN metadados jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(metadados) = 'object');

CREATE FUNCTION nexo_extrair_documento(objeto jsonb)
RETURNS TABLE (referencia text, titulo text, nome_ficheiro text, tipo text, tamanho_bytes integer,
  chave_localizador text, url text, tipo_mime text, dados bytea, metadados jsonb)
LANGUAGE sql IMMUTABLE STRICT AS $$
  WITH entrada AS (
    SELECT CASE WHEN NULLIF(objeto->>'url', '') IS NOT NULL THEN 'url' ELSE 'data' END AS chave,
      COALESCE(NULLIF(objeto->>'url', ''), objeto->>'data') AS localizador
  ), extraido AS (
    SELECT chave, localizador,
      CASE WHEN localizador ~* '^data:[^;,]+;base64,'
        THEN substring(split_part(localizador, ';', 1) FROM 6) END AS mime,
      CASE WHEN localizador ~* '^data:[^;,]+;base64,'
        THEN decode(substr(localizador, strpos(localizador, ',') + 1), 'base64') END AS ficheiro
    FROM entrada
  )
  SELECT objeto->>'id', objeto->>'title', objeto->>'fileName', objeto->>'type',
    COALESCE(octet_length(ficheiro), CASE WHEN objeto->>'sizeBytes' ~ '^[0-9]{1,9}$'
      THEN (objeto->>'sizeBytes')::integer END),
    chave, CASE WHEN ficheiro IS NULL THEN localizador END, mime, ficheiro,
    objeto - ARRAY['id', 'title', 'fileName', 'type', 'sizeBytes', chave]
  FROM extraido;
$$;

WITH extraidos AS (
  SELECT d.id_curso, d.ordem, x.*
  FROM curso_documentos d CROSS JOIN LATERAL nexo_extrair_documento(d.documento) x
)
UPDATE curso_documentos d SET
  referencia = x.referencia, titulo = x.titulo, nome_ficheiro = x.nome_ficheiro, tipo = x.tipo,
  tamanho_bytes = x.tamanho_bytes, chave_localizador = x.chave_localizador, url = x.url,
  tipo_mime = x.tipo_mime, dados = x.dados, metadados = x.metadados
FROM extraidos x WHERE (d.id_curso, d.ordem) = (x.id_curso, x.ordem);

ALTER TABLE curso_documentos DROP COLUMN documento,
  ALTER COLUMN chave_localizador SET NOT NULL,
  ADD CONSTRAINT curso_documentos_localizador_valido CHECK (
    (url IS NOT NULL AND btrim(url) <> '' AND dados IS NULL AND tipo_mime IS NULL)
    OR (url IS NULL AND dados IS NOT NULL AND tipo_mime IS NOT NULL AND octet_length(dados) = tamanho_bytes)
  );

CREATE OR REPLACE FUNCTION nexo_guardar_materiais_curso(curso text, objetivos text, requisitos text, documentos text)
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
    INSERT INTO curso_documentos (id_curso, ordem, referencia, titulo, nome_ficheiro, tipo,
      tamanho_bytes, chave_localizador, url, tipo_mime, dados, metadados)
    SELECT curso, item.ordem, x.*
    FROM jsonb_array_elements(documentos::jsonb) WITH ORDINALITY AS item(documento, ordem)
    CROSS JOIN LATERAL nexo_extrair_documento(item.documento) x;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION nexo_documentos_curso(curso text) RETURNS text
LANGUAGE sql STABLE SET search_path FROM CURRENT AS $$
  SELECT jsonb_agg(metadados || jsonb_strip_nulls(jsonb_build_object(
    'id', referencia, 'title', titulo, 'fileName', nome_ficheiro, 'type', tipo, 'sizeBytes', tamanho_bytes,
    chave_localizador, COALESCE(url, 'data:' || tipo_mime || ';base64,' || replace(encode(dados, 'base64'), chr(10), ''))
  )) ORDER BY ordem)::text
  FROM curso_documentos WHERE id_curso = curso;
$$;

DROP VIEW consulta_submissoes_questionario;

ALTER TABLE respostas_questionario
  ADD COLUMN texto text,
  ADD COLUMN multipla boolean NOT NULL DEFAULT false,
  ADD COLUMN conteudo_legado jsonb;

CREATE TABLE resposta_opcoes (
  id_submissao text NOT NULL,
  chave_pergunta text NOT NULL,
  ordem integer NOT NULL CHECK (ordem > 0),
  chave_opcao text NOT NULL,
  PRIMARY KEY (id_submissao, chave_pergunta, ordem),
  FOREIGN KEY (id_submissao, chave_pergunta) REFERENCES respostas_questionario ON DELETE CASCADE
);

UPDATE respostas_questionario
SET texto = CASE WHEN jsonb_typeof(resposta) = 'string' THEN resposta #>> '{}' END,
  multipla = CASE WHEN jsonb_typeof(resposta) = 'array'
    THEN NOT EXISTS (SELECT 1 FROM jsonb_array_elements(resposta) AS valor WHERE jsonb_typeof(valor) <> 'string') ELSE false END;

UPDATE respostas_questionario SET conteudo_legado = resposta WHERE texto IS NULL AND NOT multipla;

INSERT INTO resposta_opcoes (id_submissao, chave_pergunta, ordem, chave_opcao)
SELECT r.id_submissao, r.chave_pergunta, o.ordem, o.chave
FROM respostas_questionario r
CROSS JOIN LATERAL jsonb_array_elements_text(CASE WHEN r.multipla THEN r.resposta ELSE '[]'::jsonb END)
  WITH ORDINALITY o(chave, ordem);

ALTER TABLE respostas_questionario DROP COLUMN resposta,
  ADD CONSTRAINT respostas_representacao_valida CHECK (num_nonnulls(texto, conteudo_legado) + multipla::integer = 1);

CREATE FUNCTION nexo_guardar_respostas(submissao text, respostas jsonb)
RETURNS void LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
  INSERT INTO respostas_questionario (id_submissao, chave_pergunta, texto, multipla)
  SELECT submissao, r.key, CASE WHEN jsonb_typeof(r.value) = 'string' THEN r.value #>> '{}' END,
    jsonb_typeof(r.value) = 'array'
  FROM jsonb_each(respostas) r;

  INSERT INTO resposta_opcoes (id_submissao, chave_pergunta, ordem, chave_opcao)
  SELECT submissao, r.key, o.ordem, o.chave
  FROM jsonb_each(respostas) r
  CROSS JOIN LATERAL jsonb_array_elements_text(CASE WHEN jsonb_typeof(r.value) = 'array'
    THEN r.value ELSE '[]'::jsonb END) WITH ORDINALITY o(chave, ordem);
END;
$$;

CREATE VIEW consulta_submissoes_questionario AS
SELECT s.*,
  COALESCE((SELECT jsonb_object_agg(r.chave_pergunta,
    CASE WHEN r.multipla THEN COALESCE((SELECT jsonb_agg(o.chave_opcao ORDER BY o.ordem)
      FROM resposta_opcoes o WHERE (o.id_submissao, o.chave_pergunta) = (r.id_submissao, r.chave_pergunta)), '[]'::jsonb)
    ELSE COALESCE(to_jsonb(r.texto), r.conteudo_legado) END)
  FROM respostas_questionario r WHERE r.id_submissao = s.id), '{}'::jsonb)::text AS respostas,
  (s.resultado || jsonb_build_object('score', s.nota, 'passed', s.aprovado,
      'pendingTeacherReviewCount', s.numero_pendente))::text AS resultado_completo
FROM submissoes_questionario s;
