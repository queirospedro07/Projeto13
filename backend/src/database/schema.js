const {
  readFileSync: lerFicheiroSincronizar,
  readdirSync: readdirSincronizar,
} = require('node:fs');
const { join } = require('node:path');
const { createHash: criarResumo } = require('node:crypto');
const { obterConjuntoLigacoes } = require('./connection.js');

const DIRETORIO = join(__dirname, 'migrations');
const ATUALIZACAO_CONSULTAS = '006_atualizar_consultas_portugues.sql';
const INICIO_EVOLUCAO = '001_02_contas-e-perfis.sql';
const FIM_EVOLUCAO = '001_28_pagamentos-simulados.sql';
const INTEGRIDADE_EVOLUCAO = '001_41_integridade-do-percurso.sql';
const REGISTO_EVOLUCAO = '001_41_registar-esquema.sql';
const INTEGRIDADE_OFICIAL = '015_integridade_do_percurso.sql';

function calcularChecksum(sql) {
  return criarResumo('sha256').update(sql).digest('hex');
}

async function lerHistorico(client) {
  const { rows } = await client.query('SELECT name, checksum FROM nexo_migrations');
  return new Map(rows.map(({ name, checksum }) => [name, checksum]));
}

async function aplicarMigracao(client, nome, sql, checksum) {
  try {
    await client.query(sql);
    await client.query('INSERT INTO nexo_migrations(name, checksum) VALUES ($1, $2)', [
      nome,
      checksum,
    ]);
  } catch (erro) {
    throw new Error(`Falhou a migração ${nome}: ${erro.message}`, { cause: erro });
  }
}

function conferirChecksum(nome, sql, checksum, anterior, aceitarVersoesAnteriores) {
  if (anterior === checksum) return;
  const sqlLf = sql.replace(/\r\n/g, '\n');
  const resumos = [checksum, calcularChecksum(sqlLf), calcularChecksum(sqlLf.replace(/\n/g, '\r\n'))];
  if (
    resumos.includes(anterior) ||
    (aceitarVersoesAnteriores &&
      resumos.some((resumo) => reconhecerConsultaAnterior(nome, anterior, resumo)))
  ) return;
  throw new Error(
    `A migração ${nome} foi alterada depois de aplicada. Resumo aplicado: ${anterior}; resumo do ficheiro: ${checksum}.`,
  );
}

async function consolidarEvolucao(client, historico) {
  if (!historico.has(FIM_EVOLUCAO)) {
    throw new Error('Aplica as migrações da evolução até à etapa 28 para poder consolidar a base.');
  }

  // A migração 015 tem o mesmo SQL que a migração de integridade da etapa 41.
  const sqlIntegridade = lerFicheiroSincronizar(join(DIRETORIO, INTEGRIDADE_OFICIAL), 'utf8');
  if (!historico.has(INTEGRIDADE_EVOLUCAO)) {
    await aplicarMigracao(client, INTEGRIDADE_EVOLUCAO, sqlIntegridade, calcularChecksum(sqlIntegridade));
  }
  const sqlRegisto = lerFicheiroSincronizar(join(DIRETORIO, 'evolucao', REGISTO_EVOLUCAO), 'utf8');
  await aplicarMigracao(client, REGISTO_EVOLUCAO, sqlRegisto, calcularChecksum(sqlRegisto));
  return lerHistorico(client);
}

async function executarMigracoes(conjuntoLigacoes = obterConjuntoLigacoes(), schema) {
  const nomes = readdirSincronizar(DIRETORIO, { withFileTypes: true })
    .filter((ficheiro) => ficheiro.isFile() && ficheiro.name.endsWith('.sql'))
    .map((ficheiro) => ficheiro.name)
    .sort();
  if (!nomes.length) throw new Error('A pasta de migrações PostgreSQL está vazia.');

  const client = await conjuntoLigacoes.connect();
  let erroLigacao;
  try {
    await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
    await client.query('SELECT pg_advisory_xact_lock(63842915)');
    if (schema) {
      const { rows: [{ atual }] } = await client.query('SELECT current_schema() AS atual');
      if (atual !== schema) throw new Error(`O esquema PostgreSQL "${schema}" não está acessível.`);
    }

    await client.query(
      'CREATE TABLE IF NOT EXISTS nexo_migrations (name TEXT PRIMARY KEY, checksum TEXT NOT NULL, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())',
    );

    let historico = await lerHistorico(client);
    if (historico.has(INICIO_EVOLUCAO) && !historico.has(REGISTO_EVOLUCAO)) {
      if (nomes.some((nome) => historico.has(nome))) {
        throw new Error('O histórico mistura migrações oficiais com uma evolução por consolidar.');
      }
      historico = await consolidarEvolucao(client, historico);
    }

    const aceitarVersoesAnteriores = nomes.includes(ATUALIZACAO_CONSULTAS);
    for (const nome of nomes) {
      const sql = lerFicheiroSincronizar(join(DIRETORIO, nome), 'utf8');
      const checksum = calcularChecksum(sql);
      if (historico.has(nome)) {
        conferirChecksum(nome, sql, checksum, historico.get(nome), aceitarVersoesAnteriores);
      } else {
        await aplicarMigracao(client, nome, sql, checksum);
      }
    }

    await client.query('COMMIT');
  } catch (erro) {
    try {
      await client.query('ROLLBACK');
    } catch (erroRollback) {
      erroLigacao = erroRollback;
    }
    throw erro;
  } finally {
    client.release(erroLigacao);
  }
}

const RESUMO_ATUAL_005 = '95e07eaa2e725cd9cf9dfb5c60c7ac1c7f8b983bb591a03cd6330c7910545f2c';
const RESUMOS_ANTERIORES_005 = new Set([
  '6dbf7faca0c2283b7e948a93a844292ace80b788828e7484fb12f749c2313783',
  'c089ccc029acf71cf3a5d8ae24222436449b9d3993f81a6b64dbabdfd155f71b',
  'aead097777188542a9c21cc2a0b6657915e58d04e2960501cccc99f3db390fcb',
  '1fd6a2dc49dd0ab49f4b0597c207a90d17e0eaf5671637e320a045ef355478c4',
  '81d288defd6382a0fab49d7a26fafb0e7f2a74ec8e3667ce059ca9b5697c06ea',
  '7d2f595e00aa50c232d28368c0af709fa7cab75cfa85a540a7bca0e55b3fabba',
  'a48d3c6ea1d299910daf6f3ad7112991557ac3efa71235bf1533484ea2f443b6',
  '6bcf68b51195ba9d73c8c8f9d7d547eaf19aec95847173837910f36d8faf94a2',
  '088647db20b79b2b422846e471c69913f1e81d83ded86cda5b09f4d50cd12e9c',
  '3dbcf9109d25c1404d12b6c0172c9d99dd2ff0c07a3147ae2f8c46ce71c86834',
  '6f1f1df68d1e1241c9bebd50ac57fe02d4b1c513a26640ba4cd91253160d87e6',
]);

const resumosSemComentarios = {
  '003_initial_avatars.sql': {
    antes: ['07112011cc4bd2ae304b90fc556a4f8c427363ec300cf8dae4a76d92481c8bf4',
      '957503cb8b284584d1b1c58861a4641ee526858a5e940891a01e6d741d05b291'],
    depois: ['bf153647da912991bd72eb32cad235ce22369ddf5a1dbbf776bf8736772d3750',
      '927cddbe081d0e7acc51ebfea00b1bc0d325f3a68220db75942c3df4dcde813f'],
  },
  '004_admin_teaching.sql': {
    antes: ['54479cbd04d29fc81cb8aa2d853201c584b00d93669f9058e6b03c25b2ca9448',
      'c8477535bf09320419cde6ab993613000bc300dd57e96e06ae34e11bc05ce16c'],
    depois: ['401f904a3ec969e5ae3986ebd0e80a3cc3b8c297916e94bffb18679e83acc068',
      'dac6740bc80a9ccc759e4a54bc6d7c9c1649a5530ffe1bf8c366e786e507b42d'],
  },
  '005_consultas_portugues.sql': {
    antes: ['95e07eaa2e725cd9cf9dfb5c60c7ac1c7f8b983bb591a03cd6330c7910545f2c',
      '3dbcf9109d25c1404d12b6c0172c9d99dd2ff0c07a3147ae2f8c46ce71c86834'],
    depois: ['1af1453d5459e77943c91d5d42d540f2b1d39141851a7c1d777dde789008fe98',
      'a6316c3d8b1aaa409452424700912cf430978a503e0cf2094a307c97602713ee'],
  },
  '006_atualizar_consultas_portugues.sql': {
    antes: ['c79be1c682f5a7548196ceeb4918069a6e28acd94bc70ea4593b4cf65e32bead',
      'b05a6e150390eddcad0ad525ec2e3031565012f98cfa89d2abc59e43b8fcf47e'],
    depois: ['8b7e2ea2c72338bcc83e0ba117f49b2ece6ed8cca5e9dcc262647318e0d3738b',
      '47759d09fc8ab4cbc6c1709f0b694f09f100808dfbca3bd475b77d5e94aee7ca'],
  },
  '007_preco_referencia.sql': {
    antes: ['0f9bc997d90b86bf8dbe9c62ee64696a790f0c7772beb6a6d2c798ce6d13b91e',
      '934c04142bc0848979bc05dda2f30cb783329cca6e09ad673936d157d3ce5e0e'],
    depois: ['1fd4154b5a237ced38229387ec567a556fffdbe5012dbcca976aa2d5a45a8729',
      'd383e22864d7848fc4bec94d4c652cb93a5c830e3e9eb8db745e9f88879f9e9c'],
  },
};

function reconhecerConsultaAnterior(nome, resumoAplicado, resumoAtual) {
  const resumos = resumosSemComentarios[nome];
  if (resumos?.antes.includes(resumoAplicado) && resumos.depois.includes(resumoAtual)) return true;
  return (
    nome === '005_consultas_portugues.sql' &&
    (resumoAtual === RESUMO_ATUAL_005 || resumos?.depois.includes(resumoAtual)) &&
    RESUMOS_ANTERIORES_005.has(resumoAplicado)
  );
}

exports.executarMigracoes = executarMigracoes;
