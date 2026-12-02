const { assincronoAlgum } = require('../utils/asyncCollections.js');
const { consultarUm, consultarTodos } = require('../database/connection.js');

async function podeGerirCurso(utilizador, curso) {
  if (!utilizador?.id || !curso) return false;

  return (
    utilizador.role === 'ADMIN' ||
    utilizador.id === curso.idFormador ||
    Boolean(
      await consultarUm(
        'SELECT id FROM colaboradores_curso WHERE id_curso = $1 AND id_utilizador = $2',
        [curso.id, utilizador.id],
      ),
    )
  );
}

async function podeEstudarCurso(utilizador, curso) {
  if (!utilizador?.id || !curso) return false;
  if (await podeGerirCurso(utilizador, curso)) return true;

  return Boolean(
    await consultarUm(
      'SELECT id FROM consulta_inscricoes WHERE "idCurso" = $1 AND "idUtilizador" = $2',
      [curso.id, utilizador.id],
    ),
  );
}

async function aulaComCurso(aulaId) {
  return await consultarUm(
    'SELECT l.*, m."idCurso" FROM consulta_aulas l JOIN consulta_modulos_curso m ON m.id = l."idModulo" WHERE l.id = $1',
    [aulaId],
  );
}

function bloqueiosDoCurso(modulos, concluidas, modo) {
  const bloqueios = new Map();
  let pendenteCurso;

  for (const modulo of modulos) {
    const pendenteAnterior = pendenteCurso;
    let pendenteModulo;
    for (const aula of modulo.lessons) {
      if (concluidas.has(aula.id)) continue;
      const requisito = modo === 'sequential'
        ? pendenteCurso
        : (modo === 'modules' && pendenteAnterior) || (modulo.modoDesbloqueio === 'sequential' && pendenteModulo);
      if (requisito) bloqueios.set(aula.id, requisito);
      const pendente = aula.title || 'Aula anterior';
      pendenteCurso ??= pendente;
      pendenteModulo ??= pendente;
    }
  }
  return bloqueios;
}

async function erroAcessoAula(utilizador, curso, aulaId) {
  if (!utilizador?.id || !curso) return 'Inscreve-te no curso para aceder a esta aula.';
  if (await podeGerirCurso(utilizador, curso)) return '';
  const inscricao = await consultarUm(
    'SELECT id FROM inscricoes WHERE id_curso = $1 AND id_utilizador = $2',
    [curso.id, utilizador.id],
  );
  if (!inscricao) return 'Inscreve-te no curso para aceder a esta aula.';

  const linhas = await consultarTodos(
    `SELECT m.id AS modulo, m.modo_desbloqueio, a.id, a.titulo AS title, p.concluido
      FROM modulos_curso m JOIN aulas a ON a.id_modulo = m.id
      LEFT JOIN progresso_aulas p ON p.id_aula = a.id AND p.id_inscricao = $2
      WHERE m.id_curso = $1 ORDER BY m.indice_ordem, m.id, a.indice_ordem, a.id`,
    [curso.id, inscricao.id],
  );
  const modulos = new Map();
  const concluidas = new Set();
  for (const linha of linhas) {
    if (!modulos.has(linha.modulo)) {
      modulos.set(linha.modulo, { modoDesbloqueio: linha.modo_desbloqueio, lessons: [] });
    }
    modulos.get(linha.modulo).lessons.push(linha);
    if (linha.concluido) concluidas.add(linha.id);
  }
  const requisito = bloqueiosDoCurso(modulos.values(), concluidas, curso.modoProgressao).get(aulaId);
  return requisito ? `Conclui «${requisito}» para desbloquear esta aula.` : '';
}

async function podeAcessoEspaco(utilizador, espacoId) {
  if (!utilizador?.id) return false;
  const espaco = await consultarUm(
    'SELECT id, "idProprietario", "ePrivado" FROM consulta_espacos WHERE id = $1',
    [espacoId],
  );
  if (!espaco) return false;
  if (utilizador.role === 'ADMIN' || utilizador.id === espaco.idProprietario) return true;
  const cursos = await consultarTodos('SELECT * FROM consulta_cursos WHERE "idEspaco" = $1', [
    espaco.id,
  ]);
  if (cursos.length)
    return await assincronoAlgum(
      cursos,
      async (curso) => await podeEstudarCurso(utilizador, curso),
    );

  return Boolean(
    await consultarUm(
      'SELECT id FROM consulta_membros_espacos WHERE "idEspaco" = $1 AND "idUtilizador" = $2',
      [espaco.id, utilizador.id],
    ),
  );
}

async function podeModerateEspaco(utilizador, espacoId) {
  if (!utilizador?.id) return false;
  const espaco = await consultarUm('SELECT "idProprietario" FROM consulta_espacos WHERE id = $1', [
    espacoId,
  ]);
  if (!espaco) return false;

  return (
    utilizador.role === 'ADMIN' ||
    utilizador.id === espaco.idProprietario ||
    (await assincronoAlgum(
      await consultarTodos('SELECT * FROM consulta_cursos WHERE "idEspaco" = $1', [espacoId]),
      async (curso) => await podeGerirCurso(utilizador, curso),
    ))
  );
}

exports.podeGerirCurso = podeGerirCurso;
exports.podeEstudarCurso = podeEstudarCurso;
exports.aulaComCurso = aulaComCurso;
exports.bloqueiosDoCurso = bloqueiosDoCurso;
exports.erroAcessoAula = erroAcessoAula;
exports.podeAcessoEspaco = podeAcessoEspaco;
exports.podeModerateEspaco = podeModerateEspaco;
