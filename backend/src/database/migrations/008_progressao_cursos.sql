ALTER TABLE cursos ADD COLUMN modo_progressao TEXT NOT NULL DEFAULT 'instant'
  CHECK (modo_progressao IN ('instant', 'modules', 'sequential'));

CREATE OR REPLACE VIEW consulta_cursos AS
SELECT id, titulo AS title, slug, descricao AS description, categoria AS category,
  dificuldade AS difficulty, url_miniatura AS "urlMiniatura",
  posicao_miniatura AS "thumbnailPosition", url_banner AS "urlCapa",
  posicao_banner AS "posicaoCapa", preco AS price, e_gratuito AS "eGratuito",
  e_publicado AS "estaPublicado", estado_aprovacao AS "estadoAprovacao",
  notas_admin AS "notasAdministracao", submetido_para_revisao_em AS "submetidoParaRevisaoEm",
  revisto_em AS "revistoEm", destaque AS featured, duracao_horas AS "duracaoHoras",
  idioma AS language, id_criador AS "idFormador", id_espaco AS "idEspaco",
  modo_chamada_padrao AS "modoChamadaPredefinido",
  permitir_partilha_ecra_aluno AS "permitirPartilhaEcraAluno", permitir_camara_aluno AS "permitirCamaraAluno",
  resultados_aprendizagem AS "learningOutcomes", requisitos AS requirements, documentos AS documents,
  criado_em AS "criadoEm", atualizado_em AS "atualizadoEm", modo_progressao AS "modoProgressao"
FROM cursos;
