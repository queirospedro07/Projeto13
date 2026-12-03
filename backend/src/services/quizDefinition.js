const { consultarUm, executar } = require('../database/connection.js');
const { lerJsonCompativel } = require('../utils/fieldCompatibility.js');

async function guardarDefinicaoQuestionario(idAula, conteudo, preservarEmFalta = false) {
  let definicao;
  if (typeof conteudo === 'string' && conteudo.trim()) {
    try {
      definicao = lerJsonCompativel(conteudo);
    } catch {
      definicao = undefined;
    }
  }
  if (!Array.isArray(definicao?.questions)) {
    if (preservarEmFalta && (await consultarUm('SELECT id FROM questionarios WHERE id_aula = $1', [idAula])))
      return;
    definicao = { description: typeof conteudo === 'string' ? conteudo : '' };
  }
  await executar('SELECT nexo_guardar_questionario($1, $2::jsonb)', [idAula, JSON.stringify(definicao)]);
}

exports.guardarDefinicaoQuestionario = guardarDefinicaoQuestionario;
