const { consultarTodos, executar } = require('../database/connection.js');
const SUPPORTED = new Set([
  'website',
  'github',
  'linkedin',
  'instagram',
  'twitter',
  'youtube',
  'tiktok',
  'twitch',
  'discord',
  'facebook',
]);

function validarSocialLigacoes(entrada) {
  if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada))
    throw new Error('As redes sociais devem ser um objeto.');
  const resultado = {};
  for (const [chave, raw] of Object.entries(entrada)) {
    if (!SUPPORTED.has(chave)) throw new Error('Rede social não suportada.');
    if (typeof raw !== 'string' || raw.length > 500)
      throw new Error('Cada link deve ter até 500 caracteres.');
    const valor = raw.trim();
    if (!valor) continue;
    let url;
    try {
      url = new URL(valor);
    } catch {
      throw new Error('Introduza links http ou https válidos.');
    }

    if (
      !['http:', 'https:'].includes(url.protocol) ||
      !url.hostname.includes('.') ||
      url.username ||
      url.password ||
      /\s/.test(valor)
    ) {
      throw new Error('Introduza links http ou https válidos.');
    }

    resultado[chave] = url.href;
  }

  return resultado;
}

async function obterPerfilSocialLigacoes(utilizadorId) {
  const registos = await consultarTodos(
    'SELECT rede, url FROM perfil_ligacoes WHERE id_utilizador = $1',
    [utilizadorId],
  );
  const ligacoes = {};
  for (const { rede, url } of registos) {
    try {
      Object.assign(ligacoes, validarSocialLigacoes({ [rede]: url }));
    } catch {}
  }
  return ligacoes;
}

async function guardarPerfilSocialLigacoes(utilizadorId, ligacoes) {
  await executar('DELETE FROM perfil_ligacoes WHERE id_utilizador = $1', [utilizadorId]);
  await executar(
    `INSERT INTO perfil_ligacoes (id_utilizador, rede, url)
     SELECT $1, key, value FROM jsonb_each_text($2::jsonb)`,
    [utilizadorId, JSON.stringify(ligacoes)],
  );
}

async function atualizarPerfilSocialLegado(utilizadorId, entradas) {
  for (const [rede, url] of entradas) {
    if (!url) {
      await executar('DELETE FROM perfil_ligacoes WHERE id_utilizador = $1 AND rede = $2', [utilizadorId, rede]);
    } else {
      await executar(
        `INSERT INTO perfil_ligacoes (id_utilizador, rede, url) VALUES ($1, $2, $3)
         ON CONFLICT (id_utilizador, rede) DO UPDATE SET url = excluded.url`,
        [utilizadorId, rede, url],
      );
    }
  }
}

exports.validarSocialLigacoes = validarSocialLigacoes;
exports.obterPerfilSocialLigacoes = obterPerfilSocialLigacoes;
exports.guardarPerfilSocialLigacoes = guardarPerfilSocialLigacoes;
exports.atualizarPerfilSocialLegado = atualizarPerfilSocialLegado;
