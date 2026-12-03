const {
  readFileSync: lerFicheiroSincronizar,
  readdirSync: readdirSincronizar,
} = require('node:fs');
const { createHash: criarResumo } = require('node:crypto');
const { obterConjuntoLigacoes } = require('./connection.js');

function calcularChecksum(sql) {
  return criarResumo('sha256').update(sql).digest('hex');
}

async function executarMigracoes(conjuntoLigacoes = obterConjuntoLigacoes()) {
  const client = await conjuntoLigacoes.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(63842915)');
    await client.query(
      'CREATE TABLE IF NOT EXISTS nexo_migrations (name TEXT PRIMARY KEY, checksum TEXT NOT NULL, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())',
    );

    const diretorio = require('node:path').resolve(__dirname, './migrations/');
    for (const nome of readdirSincronizar(diretorio)
      .filter((ficheiro) => ficheiro.endsWith('.sql'))
      .sort()) {
      const sql = lerFicheiroSincronizar(
        require('node:path').resolve(__dirname, `./migrations/${nome}`),
        'utf8',
      );
      const checksum = calcularChecksum(sql);
      const existente = (
        await client.query('SELECT checksum FROM nexo_migrations WHERE name = $1', [nome])
      ).rows[0];
      if (existente && existente.checksum !== checksum) {
        const sqlLf = sql.replace(/\r\n/g, '\n');
        const resumos = [checksum, calcularChecksum(sqlLf), calcularChecksum(sqlLf.replace(/\n/g, '\r\n'))];
        const atualizacaoDisponivel = require('node:fs').existsSync(
          require('node:path').join(diretorio, '006_atualizar_consultas_portugues.sql'),
        );
        if (
          !resumos.includes(existente.checksum) &&
          (!atualizacaoDisponivel ||
            !resumos.some((resumo) => reconhecerConsultaAnterior(nome, existente.checksum, resumo)))
        )
          throw new Error(
            `A migração ${nome} foi alterada depois de aplicada. Resumo aplicado: ${existente.checksum}; resumo do ficheiro: ${checksum}.`,
          );
      }

      if (!existente) {
        await client.query(sql);
        await client.query('INSERT INTO nexo_migrations(name, checksum) VALUES ($1, $2)', [
          nome,
          checksum,
        ]);
      }
    }

    await client.query('COMMIT');
  } catch (erro) {
    await client.query('ROLLBACK');
    throw erro;
  } finally {
    client.release();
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
