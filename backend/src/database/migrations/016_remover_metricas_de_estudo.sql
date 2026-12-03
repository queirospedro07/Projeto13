DROP VIEW consulta_utilizadores;
DROP VIEW consulta_perfis;
DROP VIEW consulta_progresso_aulas;
DROP VIEW users;
DROP VIEW profiles;
DROP VIEW lesson_progress;

ALTER TABLE utilizadores
  DROP COLUMN meta_diaria_minutos,
  DROP COLUMN minutos_hoje,
  DROP COLUMN minutos_totais;

ALTER TABLE perfis DROP COLUMN mostrar_estatisticas;
ALTER TABLE progresso_aulas DROP COLUMN tempo_gasto_segundos;

CREATE VIEW users AS
SELECT id, email, nome_utilizador AS username, hash_palavra_passe AS "passwordHash",
  nome AS name, papel AS role, url_avatar AS "avatarUrl", biografia AS bio,
  localizacao AS location, 0 AS xp, 1 AS level, esta_suspenso::integer AS "isSuspended",
  criado_em AS "createdAt", atualizado_em AS "updatedAt",
  (papel = 'CREATOR' OR (papel = 'ADMIN' AND admin_formador)) AS "isTeacher"
FROM utilizadores;

CREATE VIEW consulta_utilizadores AS
SELECT id, email, username, "passwordHash" AS "hashPalavraPasse", name, role,
  "avatarUrl" AS "urlAvatar", bio, location, xp, level, "isSuspended" AS "estaSuspenso",
  "createdAt" AS "criadoEm", "updatedAt" AS "atualizadoEm", "isTeacher" AS "eFormador"
FROM users;

CREATE VIEW profiles AS
SELECT id, id_utilizador AS "userId", titulo_perfil AS headline,
  (SELECT link.url FROM perfil_ligacoes link WHERE link.id_utilizador = perfis.id_utilizador AND link.rede = 'website') AS website,
  (SELECT link.url FROM perfil_ligacoes link WHERE link.id_utilizador = perfis.id_utilizador AND link.rede = 'github') AS github,
  (SELECT link.url FROM perfil_ligacoes link WHERE link.id_utilizador = perfis.id_utilizador AND link.rede = 'linkedin') AS linkedin,
  url_banner AS "bannerUrl", posicao_banner AS "bannerPosition", e_publico::integer AS "isPublic",
  mostrar_sequencia::integer AS "showStreak", mostrar_classificacao::integer AS "showLeaderboard",
  mostrar_biografia::integer AS "showBio", mostrar_localizacao::integer AS "showLocation",
  mostrar_redes_sociais::integer AS "showSocials", mostrar_cursos::integer AS "showCourses",
  mostrar_insignias::integer AS "showBadges", preferencia_tema AS "themePreference"
FROM perfis;

CREATE VIEW consulta_perfis AS
SELECT id, "userId" AS "idUtilizador", headline, website, github, linkedin,
  "bannerUrl" AS "urlCapa", "bannerPosition" AS "posicaoCapa", "isPublic" AS "ePublico",
  "showStreak", "showLeaderboard", "showBio" AS "mostrarBiografia",
  "showLocation" AS "mostrarLocalizacao", "showSocials" AS "mostrarRedesSociais",
  "showCourses" AS "mostrarCursos", "showBadges", "themePreference" AS "preferenciaTema"
FROM profiles;

CREATE VIEW lesson_progress AS
SELECT id, id_inscricao AS "enrollmentId", id_aula AS "lessonId",
  concluido::integer AS completed, concluido_em AS "completedAt"
FROM progresso_aulas;

CREATE VIEW consulta_progresso_aulas AS
SELECT id, "enrollmentId" AS "idInscricao", "lessonId" AS "idAula",
  completed, "completedAt" AS "concluidoEm"
FROM lesson_progress;
