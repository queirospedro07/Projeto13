SET LOCAL TIME ZONE 'UTC';

DO $validar_sinalizadores$
DECLARE
  campo record;
  invalido boolean;
BEGIN
  FOR campo IN SELECT * FROM (VALUES
      ('utilizadores', 'esta_suspenso'),
      ('utilizadores', 'admin_formador'),
      ('perfis', 'e_publico'),
      ('perfis', 'mostrar_sequencia'),
      ('perfis', 'mostrar_classificacao'),
      ('perfis', 'mostrar_biografia'),
      ('perfis', 'mostrar_localizacao'),
      ('perfis', 'mostrar_redes_sociais'),
      ('perfis', 'mostrar_estatisticas'),
      ('perfis', 'mostrar_cursos'),
      ('perfis', 'mostrar_insignias'),
      ('cursos', 'e_gratuito'),
      ('cursos', 'e_publicado'),
      ('cursos', 'destaque'),
      ('cursos', 'permitir_partilha_ecra_aluno'),
      ('cursos', 'permitir_camara_aluno'),
      ('submissoes_questionario', 'aprovado'),
      ('submissoes_questionario', 'pendente'),
      ('inscricoes', 'esta_oculto'),
      ('progresso_aulas', 'concluido'),
      ('espacos', 'e_privado'),
      ('canais', 'e_voz'),
      ('canais', 'esta_bloqueado'),
      ('mensagens', 'esta_afixado'),
      ('tentativas_quiz', 'passou'),
      ('notificacoes', 'esta_lida'),
      ('mensagens_diretas', 'esta_lida')
  ) AS sinalizador(tabela, coluna)
  LOOP
    EXECUTE format('SELECT EXISTS (SELECT 1 FROM %I WHERE %I NOT IN (0, 1))', campo.tabela, campo.coluna)
    INTO invalido;
    IF invalido THEN
      RAISE EXCEPTION 'Sinalizador inválido antes da migração: %.%.', campo.tabela, campo.coluna;
    END IF;
  END LOOP;
END;
$validar_sinalizadores$;

DROP VIEW consulta_categorias;

DROP VIEW consulta_tokens_recuperacao;

DROP VIEW consulta_candidaturas_formador;

DROP VIEW consulta_colaboradores_curso;

DROP VIEW consulta_mensagens_diretas;

DROP VIEW consulta_seguidores;

DROP VIEW consulta_amizades;

DROP VIEW consulta_notificacoes;

DROP VIEW consulta_notas;

DROP VIEW consulta_certificados;

DROP VIEW consulta_tentativas_questionario;

DROP VIEW consulta_perguntas_questionario;

DROP VIEW consulta_questionarios;

DROP VIEW consulta_avaliacoes;

DROP VIEW consulta_mensagens;

DROP VIEW consulta_membros_espacos;

DROP VIEW consulta_canais;

DROP VIEW consulta_espacos;

DROP VIEW consulta_progresso_aulas;

DROP VIEW consulta_inscricoes;

DROP VIEW consulta_aulas;

DROP VIEW consulta_modulos_curso;

DROP VIEW consulta_cursos;

DROP VIEW consulta_perfis;

DROP VIEW consulta_utilizadores;

DROP VIEW creator_applications;

DROP VIEW course_collaborators;

DROP VIEW direct_messages;

DROP VIEW follows;

DROP VIEW friendships;

DROP VIEW notifications;

DROP VIEW notes;

DROP VIEW certificates;

DROP VIEW quiz_attempts;

DROP VIEW quiz_questions;

DROP VIEW quizzes;

DROP VIEW reviews;

DROP VIEW messages;

DROP VIEW memberships;

DROP VIEW channels;

DROP VIEW spaces;

DROP VIEW lesson_progress;

DROP VIEW enrollments;

DROP VIEW lessons;

DROP VIEW course_modules;

DROP VIEW courses;

DROP VIEW categories;

DROP VIEW profiles;

DROP VIEW password_reset_tokens;

DROP VIEW users;

ALTER TABLE utilizadores DROP CONSTRAINT utilizadores_admin_formador_check;

ALTER TABLE utilizadores
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN atualizado_em TYPE timestamptz USING atualizado_em::timestamptz,
  ALTER COLUMN esta_suspenso DROP DEFAULT,
  ALTER COLUMN esta_suspenso TYPE boolean USING esta_suspenso::boolean,
  ALTER COLUMN esta_suspenso SET DEFAULT false,
  ALTER COLUMN admin_formador DROP DEFAULT,
  ALTER COLUMN admin_formador TYPE boolean USING admin_formador::boolean,
  ALTER COLUMN admin_formador SET DEFAULT true;

ALTER TABLE tokens_recuperacao_palavra_passe
  ALTER COLUMN expira_em TYPE timestamptz USING expira_em::timestamptz,
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz;

ALTER TABLE perfis
  ALTER COLUMN e_publico DROP DEFAULT,
  ALTER COLUMN e_publico TYPE boolean USING e_publico::boolean,
  ALTER COLUMN e_publico SET DEFAULT true,
  ALTER COLUMN mostrar_sequencia DROP DEFAULT,
  ALTER COLUMN mostrar_sequencia TYPE boolean USING mostrar_sequencia::boolean,
  ALTER COLUMN mostrar_sequencia SET DEFAULT true,
  ALTER COLUMN mostrar_classificacao DROP DEFAULT,
  ALTER COLUMN mostrar_classificacao TYPE boolean USING mostrar_classificacao::boolean,
  ALTER COLUMN mostrar_classificacao SET DEFAULT true,
  ALTER COLUMN mostrar_biografia DROP DEFAULT,
  ALTER COLUMN mostrar_biografia TYPE boolean USING mostrar_biografia::boolean,
  ALTER COLUMN mostrar_biografia SET DEFAULT true,
  ALTER COLUMN mostrar_localizacao DROP DEFAULT,
  ALTER COLUMN mostrar_localizacao TYPE boolean USING mostrar_localizacao::boolean,
  ALTER COLUMN mostrar_localizacao SET DEFAULT true,
  ALTER COLUMN mostrar_redes_sociais DROP DEFAULT,
  ALTER COLUMN mostrar_redes_sociais TYPE boolean USING mostrar_redes_sociais::boolean,
  ALTER COLUMN mostrar_redes_sociais SET DEFAULT true,
  ALTER COLUMN mostrar_estatisticas DROP DEFAULT,
  ALTER COLUMN mostrar_estatisticas TYPE boolean USING mostrar_estatisticas::boolean,
  ALTER COLUMN mostrar_estatisticas SET DEFAULT true,
  ALTER COLUMN mostrar_cursos DROP DEFAULT,
  ALTER COLUMN mostrar_cursos TYPE boolean USING mostrar_cursos::boolean,
  ALTER COLUMN mostrar_cursos SET DEFAULT true,
  ALTER COLUMN mostrar_insignias DROP DEFAULT,
  ALTER COLUMN mostrar_insignias TYPE boolean USING mostrar_insignias::boolean,
  ALTER COLUMN mostrar_insignias SET DEFAULT true;

ALTER TABLE consentimentos_utilizador
  ALTER COLUMN termos_aceites_em TYPE timestamptz USING termos_aceites_em::timestamptz;

ALTER TABLE denuncias
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN atualizado_em TYPE timestamptz USING atualizado_em::timestamptz;

ALTER TABLE cursos
  ALTER COLUMN submetido_para_revisao_em TYPE timestamptz USING submetido_para_revisao_em::timestamptz,
  ALTER COLUMN revisto_em TYPE timestamptz USING revisto_em::timestamptz,
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN atualizado_em TYPE timestamptz USING atualizado_em::timestamptz,
  ALTER COLUMN e_gratuito DROP DEFAULT,
  ALTER COLUMN e_gratuito TYPE boolean USING e_gratuito::boolean,
  ALTER COLUMN e_gratuito SET DEFAULT true,
  ALTER COLUMN e_publicado DROP DEFAULT,
  ALTER COLUMN e_publicado TYPE boolean USING e_publicado::boolean,
  ALTER COLUMN e_publicado SET DEFAULT true,
  ALTER COLUMN destaque DROP DEFAULT,
  ALTER COLUMN destaque TYPE boolean USING destaque::boolean,
  ALTER COLUMN destaque SET DEFAULT false,
  ALTER COLUMN permitir_partilha_ecra_aluno DROP DEFAULT,
  ALTER COLUMN permitir_partilha_ecra_aluno TYPE boolean USING permitir_partilha_ecra_aluno::boolean,
  ALTER COLUMN permitir_partilha_ecra_aluno SET DEFAULT true,
  ALTER COLUMN permitir_camara_aluno DROP DEFAULT,
  ALTER COLUMN permitir_camara_aluno TYPE boolean USING permitir_camara_aluno::boolean,
  ALTER COLUMN permitir_camara_aluno SET DEFAULT true;

ALTER TABLE submissoes_questionario
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN revisto_em TYPE timestamptz USING revisto_em::timestamptz,
  ALTER COLUMN aprovado DROP DEFAULT,
  ALTER COLUMN aprovado TYPE boolean USING aprovado::boolean,
  ALTER COLUMN aprovado SET DEFAULT false,
  ALTER COLUMN pendente DROP DEFAULT,
  ALTER COLUMN pendente TYPE boolean USING pendente::boolean,
  ALTER COLUMN pendente SET DEFAULT false;

ALTER TABLE submissoes_projeto
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN revisto_em TYPE timestamptz USING revisto_em::timestamptz;

ALTER TABLE inscricoes
  ALTER COLUMN inscrito_em TYPE timestamptz USING inscrito_em::timestamptz,
  ALTER COLUMN concluido_em TYPE timestamptz USING concluido_em::timestamptz,
  ALTER COLUMN esta_oculto DROP DEFAULT,
  ALTER COLUMN esta_oculto TYPE boolean USING esta_oculto::boolean,
  ALTER COLUMN esta_oculto SET DEFAULT false;

ALTER TABLE progresso_aulas
  ALTER COLUMN concluido_em TYPE timestamptz USING concluido_em::timestamptz,
  ALTER COLUMN concluido DROP DEFAULT,
  ALTER COLUMN concluido TYPE boolean USING concluido::boolean,
  ALTER COLUMN concluido SET DEFAULT false;

ALTER TABLE espacos
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN e_privado DROP DEFAULT,
  ALTER COLUMN e_privado TYPE boolean USING e_privado::boolean,
  ALTER COLUMN e_privado SET DEFAULT false;

ALTER TABLE canais
  ALTER COLUMN e_voz DROP DEFAULT,
  ALTER COLUMN e_voz TYPE boolean USING e_voz::boolean,
  ALTER COLUMN e_voz SET DEFAULT false,
  ALTER COLUMN esta_bloqueado DROP DEFAULT,
  ALTER COLUMN esta_bloqueado TYPE boolean USING esta_bloqueado::boolean,
  ALTER COLUMN esta_bloqueado SET DEFAULT false;

ALTER TABLE membros_espacos
  ALTER COLUMN aderiu_em TYPE timestamptz USING aderiu_em::timestamptz;

ALTER TABLE mensagens
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN atualizado_em TYPE timestamptz USING atualizado_em::timestamptz,
  ALTER COLUMN esta_afixado DROP DEFAULT,
  ALTER COLUMN esta_afixado TYPE boolean USING esta_afixado::boolean,
  ALTER COLUMN esta_afixado SET DEFAULT false;

ALTER TABLE resolucoes_mensagens
  ALTER COLUMN resolvido_em TYPE timestamptz USING resolvido_em::timestamptz;

ALTER TABLE avaliacoes
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz;

ALTER TABLE tentativas_quiz
  ALTER COLUMN tentado_em TYPE timestamptz USING tentado_em::timestamptz,
  ALTER COLUMN passou TYPE boolean USING passou::boolean;

ALTER TABLE certificados
  ALTER COLUMN emitido_em TYPE timestamptz USING emitido_em::timestamptz;

ALTER TABLE notas
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN atualizado_em TYPE timestamptz USING atualizado_em::timestamptz;

ALTER TABLE notificacoes
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN esta_lida DROP DEFAULT,
  ALTER COLUMN esta_lida TYPE boolean USING esta_lida::boolean,
  ALTER COLUMN esta_lida SET DEFAULT false;

ALTER TABLE amizades
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN atualizado_em TYPE timestamptz USING atualizado_em::timestamptz;

ALTER TABLE seguidores
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz;

ALTER TABLE mensagens_diretas
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN esta_lida DROP DEFAULT,
  ALTER COLUMN esta_lida TYPE boolean USING esta_lida::boolean,
  ALTER COLUMN esta_lida SET DEFAULT false;

ALTER TABLE colaboradores_curso
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz;

ALTER TABLE candidaturas_criador
  ALTER COLUMN revisto_em TYPE timestamptz USING revisto_em::timestamptz,
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz,
  ALTER COLUMN atualizado_em TYPE timestamptz USING atualizado_em::timestamptz;

ALTER TABLE simulacoes_pagamento
  ALTER COLUMN criado_em TYPE timestamptz USING criado_em::timestamptz;

ALTER TABLE cursos DROP CONSTRAINT cursos_preco_referencia_valido;
ALTER TABLE cursos
  ALTER COLUMN preco TYPE numeric(12,2) USING round(preco::numeric, 2),
  ALTER COLUMN duracao_horas TYPE numeric USING duracao_horas::numeric,
  ADD CONSTRAINT cursos_preco_valido CHECK (preco BETWEEN 0 AND 9999999999.99),
  ADD CONSTRAINT cursos_preco_referencia_valido CHECK (preco_referencia IS NULL OR preco_referencia > preco),
  ADD CONSTRAINT cursos_duracao_valida CHECK (duracao_horas BETWEEN 0 AND 10000),
  ADD CONSTRAINT cursos_estado_valido CHECK (estado_aprovacao IN ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED')),
  ADD CONSTRAINT cursos_espaco_fk FOREIGN KEY (id_espaco) REFERENCES espacos(id) ON DELETE SET NULL;

ALTER TABLE utilizadores
  ADD CONSTRAINT utilizadores_papel_valido CHECK (papel IN ('STUDENT', 'CREATOR', 'ADMIN')),
  ADD CONSTRAINT utilizadores_tempo_valido CHECK (meta_diaria_minutos >= 0 AND minutos_hoje >= 0 AND minutos_totais >= 0);
CREATE UNIQUE INDEX utilizadores_email_normalizado_uq ON utilizadores (lower(email));
CREATE UNIQUE INDEX utilizadores_username_normalizado_uq ON utilizadores (lower(nome_utilizador));

ALTER TABLE tokens_recuperacao_palavra_passe
  ADD CONSTRAINT tokens_recuperacao_expiracao_valida CHECK (expira_em > criado_em);
ALTER TABLE modulos_curso
  ADD CONSTRAINT modulos_ordem_valida CHECK (indice_ordem >= 0),
  ADD CONSTRAINT modulos_desbloqueio_valido CHECK (modo_desbloqueio IN ('instant', 'sequential'));
ALTER TABLE aulas
  ADD CONSTRAINT aulas_medidas_validas CHECK (duracao_minutos >= 0 AND indice_ordem >= 0 AND recompensa_xp >= 0),
  ADD CONSTRAINT aulas_tipo_valido CHECK (tipo IN ('video', 'text', 'article', 'resource', 'quiz', 'project'));
ALTER TABLE inscricoes
  ALTER COLUMN percentagem_progresso TYPE numeric USING percentagem_progresso::numeric,
  ADD CONSTRAINT inscricoes_percentagem_valida CHECK (percentagem_progresso BETWEEN 0 AND 100),
  ADD CONSTRAINT inscricoes_ultima_aula_fk FOREIGN KEY (id_ultima_aula) REFERENCES aulas(id) ON DELETE SET NULL;
ALTER TABLE progresso_aulas
  ADD CONSTRAINT progresso_tempo_valido CHECK (tempo_gasto_segundos >= 0);
ALTER TABLE avaliacoes
  ALTER COLUMN classificacao TYPE smallint,
  ADD CONSTRAINT avaliacoes_classificacao_valida CHECK (classificacao BETWEEN 1 AND 5);
CREATE UNIQUE INDEX avaliacoes_aluno_curso_uq ON avaliacoes (id_curso, id_utilizador);

ALTER TABLE questionarios
  ALTER COLUMN pontuacao_aprovacao TYPE smallint,
  ADD CONSTRAINT questionarios_pontuacao_valida CHECK (pontuacao_aprovacao BETWEEN 0 AND 100 AND recompensa_xp >= 0);
ALTER TABLE perguntas_quiz
  ADD CONSTRAINT perguntas_quiz_ordem_valida CHECK (indice_ordem >= 0);
ALTER TABLE tentativas_quiz
  ALTER COLUMN pontuacao TYPE smallint,
  ADD CONSTRAINT tentativas_quiz_pontuacao_valida CHECK (pontuacao BETWEEN 0 AND 100);
ALTER TABLE submissoes_questionario
  ALTER COLUMN nota TYPE smallint,
  ADD CONSTRAINT submissoes_questionario_nota_valida CHECK (nota BETWEEN 0 AND 100);
ALTER TABLE certificados
  ALTER COLUMN pontuacao TYPE smallint,
  ADD CONSTRAINT certificados_pontuacao_valida CHECK (pontuacao BETWEEN 0 AND 100);
ALTER TABLE submissoes_projeto
  ADD CONSTRAINT submissoes_projeto_estado_valido CHECK (estado IN ('SUBMITTED', 'APPROVED', 'CHANGES_REQUESTED'));
ALTER TABLE notas
  ADD CONSTRAINT notas_utilizador_aula_uq UNIQUE (id_utilizador, id_aula);
ALTER TABLE candidaturas_criador
  ADD CONSTRAINT candidaturas_experiencia_valida CHECK (anos_experiencia >= 0),
  ADD CONSTRAINT candidaturas_revisor_fk FOREIGN KEY (revisto_por) REFERENCES utilizadores(id) ON DELETE SET NULL;
ALTER TABLE amizades
  ADD CONSTRAINT amizades_utilizadores_distintos CHECK (id_solicitante <> id_destinatario);
ALTER TABLE seguidores
  ADD CONSTRAINT seguidores_utilizadores_distintos CHECK (id_seguidor <> id_a_seguir);
ALTER TABLE mensagens
  ADD CONSTRAINT mensagens_canal_id_uq UNIQUE (id_canal, id),
  ADD CONSTRAINT mensagens_pai_no_canal_fk FOREIGN KEY (id_canal, id_pai) REFERENCES mensagens(id_canal, id) ON DELETE SET NULL (id_pai),
  ADD CONSTRAINT mensagens_pai_distinto CHECK (id_pai IS DISTINCT FROM id);

CREATE INDEX cursos_espaco_idx ON cursos (id_espaco) WHERE id_espaco IS NOT NULL;
CREATE INDEX membros_espacos_curso_idx ON membros_espacos (id_espaco, id_utilizador);
CREATE INDEX mensagens_canal_data_idx ON mensagens (id_canal, criado_em, id);
CREATE INDEX mensagens_diretas_conversa_idx ON mensagens_diretas (id_remetente, id_destinatario, criado_em, id);
CREATE INDEX seguidores_destino_idx ON seguidores (id_a_seguir, id_seguidor);

CREATE OR REPLACE VIEW users AS
SELECT id, email, nome_utilizador AS username, hash_palavra_passe AS "passwordHash", nome AS name,
  papel AS role, url_avatar AS "avatarUrl", biografia AS bio, localizacao AS location,
  meta_diaria_minutos AS "dailyGoalMinutes", minutos_hoje AS "minutesToday",
  minutos_totais AS "totalMinutes", 0 AS xp, 1 AS level, esta_suspenso::integer AS "isSuspended",
  criado_em AS "createdAt", atualizado_em AS "updatedAt",
  (papel = 'CREATOR' OR (papel = 'ADMIN' AND admin_formador)) AS "isTeacher"
FROM utilizadores;

CREATE OR REPLACE VIEW password_reset_tokens AS
    SELECT id, id_utilizador AS user_id, hash_token AS token_hash, expira_em AS expires_at, criado_em AS created_at
    FROM tokens_recuperacao_palavra_passe;

CREATE OR REPLACE VIEW profiles AS
    SELECT
      id, id_utilizador AS "userId", titulo_perfil AS headline, website, github, linkedin,
      url_banner AS "bannerUrl", posicao_banner AS "bannerPosition",
      e_publico::integer AS "isPublic", mostrar_sequencia::integer AS "showStreak", mostrar_classificacao::integer AS "showLeaderboard",
      mostrar_biografia::integer AS "showBio", mostrar_localizacao::integer AS "showLocation", mostrar_redes_sociais::integer AS "showSocials",
      mostrar_estatisticas::integer AS "showStats", mostrar_cursos::integer AS "showCourses", mostrar_insignias::integer AS "showBadges",
      preferencia_tema AS "themePreference"
    FROM perfis;

CREATE OR REPLACE VIEW categories AS
    SELECT id, nome AS name, slug, descricao AS description, icone AS icon
    FROM categorias;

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
      resultados_aprendizagem AS "learningOutcomes", requisitos AS requirements, documentos AS documents,
      criado_em AS "createdAt", atualizado_em AS "updatedAt"
    FROM cursos;

CREATE OR REPLACE VIEW course_modules AS
    SELECT id, id_curso AS "courseId", titulo AS title, descricao AS description, indice_ordem AS "orderIndex", COALESCE(modo_desbloqueio, 'instant') AS "dripMode"
    FROM modulos_curso;

CREATE OR REPLACE VIEW lessons AS
    SELECT
      id, id_modulo AS "moduleId", titulo AS title, tipo AS type, conteudo AS content,
      url_video AS "videoUrl", duracao_minutos AS "durationMin", indice_ordem AS "orderIndex",
      recompensa_xp AS "xpReward"
    FROM aulas;

CREATE OR REPLACE VIEW enrollments AS
    SELECT
      id, id_utilizador AS "userId", id_curso AS "courseId", inscrito_em AS "enrolledAt",
      concluido_em AS "completedAt", percentagem_progresso AS "progressPercent",
      id_ultima_aula AS "lastLessonId", esta_oculto::integer AS "isHidden"
    FROM inscricoes;

CREATE OR REPLACE VIEW lesson_progress AS
    SELECT
      id, id_inscricao AS "enrollmentId", id_aula AS "lessonId",
      concluido::integer AS completed, concluido_em AS "completedAt",
      tempo_gasto_segundos AS "timeSpentSeconds"
    FROM progresso_aulas;

CREATE OR REPLACE VIEW spaces AS
    SELECT
      id, nome AS name, slug, descricao AS description, url_icone AS "iconUrl",
      url_banner AS "bannerUrl", posicao_banner AS "bannerPosition", e_privado::integer AS "isPrivate",
      categoria AS category, id_proprietario AS "ownerId", total_membros AS "memberCount",
      criado_em AS "createdAt"
    FROM espacos;

CREATE OR REPLACE VIEW channels AS
    SELECT
      id, id_espaco AS "spaceId", nome AS name, tipo AS type, topico AS topic,
      indice_ordem AS "orderIndex", e_voz::integer AS "isVoice", esta_bloqueado::integer AS "isLocked",
      modo_acesso AS "accessMode", modo_voz AS "voiceMode", questao_orientadora AS "guidingQuestion",
      diretrizes AS guidelines
    FROM canais;

CREATE OR REPLACE VIEW memberships AS
    SELECT id, id_utilizador AS "userId", id_espaco AS "spaceId", papel AS role, aderiu_em AS "joinedAt"
    FROM membros_espacos;

CREATE OR REPLACE VIEW messages AS
    SELECT
      id, id_canal AS "channelId", id_utilizador AS "userId", conteudo AS content,
      id_pai AS "parentId", anexos AS attachments, esta_afixado::integer AS "isPinned",
      criado_em AS "createdAt", atualizado_em AS "updatedAt"
    FROM mensagens;

CREATE OR REPLACE VIEW reviews AS
    SELECT id, id_curso AS "courseId", id_utilizador AS "userId", classificacao AS rating, comentario AS comment, criado_em AS "createdAt"
    FROM avaliacoes;

CREATE OR REPLACE VIEW quizzes AS
    SELECT id, id_aula AS "lessonId", titulo AS title, descricao AS description, pontuacao_aprovacao AS "passingScore", recompensa_xp AS "xpReward"
    FROM questionarios;

CREATE OR REPLACE VIEW quiz_questions AS
    SELECT id, id_quiz AS "quizId", pergunta AS question, opcoes AS options, indice_opcao_correta AS "correctOptionIndex", explicacao AS explanation, indice_ordem AS "orderIndex"
    FROM perguntas_quiz;

CREATE OR REPLACE VIEW quiz_attempts AS
    SELECT id, id_quiz AS "quizId", id_utilizador AS "userId", pontuacao AS score, passou::integer AS passed, tentado_em AS "attemptedAt"
    FROM tentativas_quiz;

CREATE OR REPLACE VIEW certificates AS
    SELECT id, id_utilizador AS "userId", id_curso AS "courseId", nome_destinatario AS "recipientName", titulo_curso AS "courseTitle", id_credencial AS "credentialId", emitido_em AS "issuedAt", pontuacao AS score
    FROM certificados;

CREATE OR REPLACE VIEW notes AS
    SELECT id, id_utilizador AS "userId", id_aula AS "lessonId", conteudo AS content, criado_em AS "createdAt", atualizado_em AS "updatedAt"
    FROM notas;

CREATE OR REPLACE VIEW notifications AS
    SELECT id, id_utilizador AS "userId", tipo AS type, titulo AS title, conteudo AS content, ligacao AS link, esta_lida::integer AS "isRead", criado_em AS "createdAt"
    FROM notificacoes;

CREATE OR REPLACE VIEW friendships AS
    SELECT id, id_solicitante AS "requesterId", id_destinatario AS "addresseeId", estado AS status, criado_em AS "createdAt", atualizado_em AS "updatedAt"
    FROM amizades;

CREATE OR REPLACE VIEW follows AS
    SELECT id, id_seguidor AS "followerId", id_a_seguir AS "followingId", criado_em AS "createdAt"
    FROM seguidores;

CREATE OR REPLACE VIEW direct_messages AS
    SELECT id, id_remetente AS "senderId", id_destinatario AS "receiverId", conteudo AS content, esta_lida::integer AS "isRead", criado_em AS "createdAt"
    FROM mensagens_diretas;

CREATE OR REPLACE VIEW course_collaborators AS
    SELECT 
      cc.id,
      cc.id_curso AS "courseId",
      cc.id_utilizador AS "userId",
      cc.criado_em AS "createdAt",
      u.nome AS name,
      u.email AS email,
      u.nome_utilizador AS username,
      u.url_avatar AS "avatarUrl",
      u.papel AS role
    FROM colaboradores_curso cc
    JOIN utilizadores u ON cc.id_utilizador = u.id;

CREATE OR REPLACE VIEW creator_applications AS
    SELECT id, id_utilizador AS "userId", nome_completo AS "fullName", biografia AS bio, especialidade AS expertise, anos_experiencia AS "experienceYears", url_portfolio AS "portfolioUrl", motivacao AS motivation, cursos_propostos AS "proposedCourses", url_video_amostra AS "sampleVideoUrl", estado AS status, parecer_admin AS "adminFeedback", revisto_por AS "reviewedBy", revisto_em AS "reviewedAt", criado_em AS "createdAt", atualizado_em AS "updatedAt"
    FROM candidaturas_criador;

CREATE OR REPLACE VIEW consulta_utilizadores AS SELECT "id", "email", "username", "passwordHash" AS "hashPalavraPasse", "name", "role", "avatarUrl" AS "urlAvatar", "bio", "location", "dailyGoalMinutes" AS "objetivoDiarioMinutos", "minutesToday" AS "minutosHoje", "totalMinutes" AS "minutosTotais", "xp", "level", "isSuspended" AS "estaSuspenso", "createdAt" AS "criadoEm", "updatedAt" AS "atualizadoEm", "isTeacher" AS "eFormador" FROM users;

CREATE OR REPLACE VIEW consulta_perfis AS SELECT "id", "userId" AS "idUtilizador", "headline", "website", "github", "linkedin", "bannerUrl" AS "urlCapa", "bannerPosition" AS "posicaoCapa", "isPublic" AS "ePublico", "showStreak", "showLeaderboard", "showBio" AS "mostrarBiografia", "showLocation" AS "mostrarLocalizacao", "showSocials" AS "mostrarRedesSociais", "showStats" AS "mostrarEstatisticas", "showCourses" AS "mostrarCursos", "showBadges", "themePreference" AS "preferenciaTema" FROM profiles;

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
  resultados_aprendizagem AS "learningOutcomes", requisitos AS requirements, documentos AS documents,
  criado_em AS "criadoEm", atualizado_em AS "atualizadoEm", modo_progressao AS "modoProgressao"
FROM cursos;

CREATE OR REPLACE VIEW consulta_modulos_curso AS SELECT "id", "courseId" AS "idCurso", "title", "description", "orderIndex" AS "indiceOrdem", "dripMode" AS "modoDesbloqueio" FROM course_modules;

CREATE OR REPLACE VIEW consulta_aulas AS SELECT "id", "moduleId" AS "idModulo", "title", "type", "content", "videoUrl" AS "urlVideo", "durationMin" AS "duracaoMinutos", "orderIndex" AS "indiceOrdem", "xpReward" AS "recompensaExperiencia" FROM lessons;

CREATE OR REPLACE VIEW consulta_inscricoes AS SELECT "id", "userId" AS "idUtilizador", "courseId" AS "idCurso", "enrolledAt" AS "inscritoEm", "completedAt" AS "concluidoEm", "progressPercent" AS "percentagemProgresso", "lastLessonId" AS "idUltimaAula", "isHidden" AS "estaOculto" FROM enrollments;

CREATE OR REPLACE VIEW consulta_progresso_aulas AS SELECT "id", "enrollmentId" AS "idInscricao", "lessonId" AS "idAula", "completed", "completedAt" AS "concluidoEm", "timeSpentSeconds" AS "tempoGastoSegundos" FROM lesson_progress;

CREATE OR REPLACE VIEW consulta_espacos AS SELECT "id", "name", "slug", "description", "iconUrl" AS "urlIcone", "bannerUrl" AS "urlCapa", "bannerPosition" AS "posicaoCapa", "isPrivate" AS "ePrivado", "category", "ownerId" AS "idProprietario", "memberCount" AS "totalMembros", "createdAt" AS "criadoEm" FROM spaces;

CREATE OR REPLACE VIEW consulta_canais AS SELECT "id", "spaceId" AS "idEspaco", "name", "type", "topic", "orderIndex" AS "indiceOrdem", "isVoice" AS "eVoz", "isLocked" AS "estaBloqueado", "accessMode" AS "modoAcesso", "voiceMode" AS "modoVoz", "guidingQuestion" AS "perguntaOrientadora", "guidelines" FROM channels;

CREATE OR REPLACE VIEW consulta_membros_espacos AS SELECT "id", "userId" AS "idUtilizador", "spaceId" AS "idEspaco", "role", "joinedAt" AS "aderiuEm" FROM memberships;

CREATE OR REPLACE VIEW consulta_mensagens AS SELECT "id", "channelId" AS "idCanal", "userId" AS "idUtilizador", "content", "parentId" AS "idPai", "attachments", "isPinned" AS "estaAfixada", "createdAt" AS "criadoEm", "updatedAt" AS "atualizadoEm" FROM messages;

CREATE OR REPLACE VIEW consulta_avaliacoes AS SELECT "id", "courseId" AS "idCurso", "userId" AS "idUtilizador", "rating", "comment", "createdAt" AS "criadoEm" FROM reviews;

CREATE OR REPLACE VIEW consulta_questionarios AS SELECT "id", "lessonId" AS "idAula", "title", "description", "passingScore" AS "pontuacaoAprovacao", "xpReward" AS "recompensaExperiencia" FROM quizzes;

CREATE OR REPLACE VIEW consulta_perguntas_questionario AS SELECT "id", "quizId" AS "idQuestionario", "question", "options", "correctOptionIndex" AS "indiceOpcaoCorreta", "explanation", "orderIndex" AS "indiceOrdem" FROM quiz_questions;

CREATE OR REPLACE VIEW consulta_tentativas_questionario AS SELECT "id", "quizId" AS "idQuestionario", "userId" AS "idUtilizador", "score", "passed", "attemptedAt" AS "tentadoEm" FROM quiz_attempts;

CREATE OR REPLACE VIEW consulta_certificados AS SELECT "id", "userId" AS "idUtilizador", "courseId" AS "idCurso", "recipientName" AS "nomeDestinatario", "courseTitle" AS "tituloCurso", "credentialId" AS "idCredencial", "issuedAt" AS "emitidoEm", "score" FROM certificates;

CREATE OR REPLACE VIEW consulta_notas AS SELECT "id", "userId" AS "idUtilizador", "lessonId" AS "idAula", "content", "createdAt" AS "criadoEm", "updatedAt" AS "atualizadoEm" FROM notes;

CREATE OR REPLACE VIEW consulta_notificacoes AS SELECT "id", "userId" AS "idUtilizador", "type", "title", "content", "link", "isRead" AS "estaLida", "createdAt" AS "criadoEm" FROM notifications;

CREATE OR REPLACE VIEW consulta_amizades AS SELECT "id", "requesterId" AS "idSolicitante", "addresseeId" AS "idDestinatario", "status", "createdAt" AS "criadoEm", "updatedAt" AS "atualizadoEm" FROM friendships;

CREATE OR REPLACE VIEW consulta_seguidores AS SELECT "id", "followerId" AS "idSeguidor", "followingId" AS "idSeguido", "createdAt" AS "criadoEm" FROM follows;

CREATE OR REPLACE VIEW consulta_mensagens_diretas AS SELECT "id", "senderId" AS "idRemetente", "receiverId" AS "idDestinatarioMensagem", "content", "isRead" AS "estaLida", "createdAt" AS "criadoEm" FROM direct_messages;

CREATE OR REPLACE VIEW consulta_colaboradores_curso AS SELECT "id", "courseId" AS "idCurso", "userId" AS "idUtilizador", "createdAt" AS "criadoEm", "name", "email", "username", "avatarUrl" AS "urlAvatar", "role" FROM course_collaborators;

CREATE OR REPLACE VIEW consulta_candidaturas_formador AS SELECT "id", "userId" AS "idUtilizador", "fullName" AS "nomeCompleto", "bio", "expertise", "experienceYears" AS "anosExperiencia", "portfolioUrl" AS "urlPortefolio", "motivation", "proposedCourses" AS "cursosPropostos", "sampleVideoUrl" AS "urlVideoExemplo", "status", "adminFeedback" AS "parecerAdministracao", "reviewedBy" AS "revistoPor", "reviewedAt" AS "revistoEm", "createdAt" AS "criadoEm", "updatedAt" AS "atualizadoEm" FROM creator_applications;

CREATE OR REPLACE VIEW consulta_tokens_recuperacao AS SELECT "id", "user_id", "token_hash", "expires_at", "created_at" FROM password_reset_tokens;

CREATE OR REPLACE VIEW consulta_categorias AS SELECT "id", "name", "slug", "description", "icon" FROM categories;
