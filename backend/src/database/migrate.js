const { ligarBaseDados, fecharBaseDados } = require('./connection.js');

async function principal() {
  try {
    await ligarBaseDados();
    console.log('Migrações PostgreSQL verificadas.');
  } finally {
    await fecharBaseDados();
  }
}

principal().catch((erro) => {
  console.error('Migração interrompida:', erro.message);
  process.exitCode = 1;
});
