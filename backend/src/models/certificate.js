const { consultarUm, consultarTodos } = require('../database/connection.js');
const Certificado = {
  procurarCertificadoDoTitular(parametros = []) {
    return consultarUm(
      `SELECT id, "nomeDestinatario", "tituloCurso", "idCredencial", "emitidoEm"
       FROM consulta_certificados
       WHERE (id = $1 OR "idCredencial" = $1) AND "idUtilizador" = $2`,
      parametros,
    );
  },
  listarCertificadosPorUtilizadorId(parametros = []) {
    return consultarTodos(
      `SELECT c.*, co.title as course_title, co."urlMiniatura"
       FROM consulta_certificados c
       JOIN consulta_cursos co ON c."idCurso" = co.id
       WHERE c."idUtilizador" = $1
       ORDER BY c."emitidoEm" DESC`,
      parametros,
    );
  },
};

module.exports = Certificado;
