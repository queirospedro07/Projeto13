const { consultarTodos, consultarUm, executar } = require('../database/connection.js');
const Questionario = {
  listarSubmissoesQuestionario(parametros = []) {
    return consultarTodos(
      `SELECT s.*, u.name AS "studentName", u.username AS "studentUsername", l.title AS "lessonTitle", m."idCurso", c.title AS "tituloCurso"
       FROM consulta_submissoes_questionario s JOIN consulta_utilizadores u ON u.id=s.id_utilizador JOIN consulta_aulas l ON l.id=s.id_aula
       JOIN consulta_modulos_curso m ON m.id=l."idModulo" JOIN consulta_cursos c ON c.id=m."idCurso"
       WHERE s.numero_pendente > 0 AND ($2::boolean OR c."idFormador"=$1 OR EXISTS (SELECT 1 FROM colaboradores_curso cc WHERE cc.id_curso=c.id AND cc.id_utilizador=$1))
       ORDER BY s.criado_em LIMIT 200`,
      parametros,
    );
  },
  procurarCursosPorId(parametros = []) {
    return consultarUm('SELECT * FROM consulta_cursos WHERE id = $1', parametros);
  },
  procurarTentativaPorId(parametros = []) {
    return consultarUm('SELECT * FROM consulta_submissoes_questionario WHERE id = $1', parametros);
  },
  reverQuestionarioSubmissao(parametros = []) {
    return executar(
      'UPDATE submissoes_questionario SET nota = $1, aprovado = $2, numero_pendente = 0, revisto_por = $3, revisto_em = $4 WHERE id = $5',
      parametros,
    );
  },
  procurarRecentePorIdUtilizadorAndIdAula(parametros = []) {
    return consultarUm(
      'SELECT resultado_completo AS resultado FROM consulta_submissoes_questionario WHERE id_utilizador = $1 AND id_aula = $2 ORDER BY criado_em DESC, id DESC LIMIT 1',
      parametros,
    );
  },
  procurarGuardadoPorId(parametros = []) {
    return consultarUm('SELECT "idAula" FROM consulta_questionarios WHERE id = $1', parametros);
  },
};

module.exports = Questionario;
