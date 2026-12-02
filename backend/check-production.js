require('./src/config/environment.js');

const { validarAmbienteProducao, verificarContasProducao } = require('./src/config/production.js');
const { fecharBaseDados } = require('./src/database/connection.js');

async function principal() {
  const erros = validarAmbienteProducao(process.env);
  if (erros.length) throw new Error(erros.join('\n'));

  await verificarContasProducao();
  console.log('Configuração de produção e PostgreSQL verificados.');
}

principal()
  .catch((erro) => {
    console.error(erro.message);
    process.exitCode = 1;
  })
  .finally(fecharBaseDados);
