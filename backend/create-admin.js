const {
  ligarBaseDados,
  executar,
  transacao,
  fecharBaseDados,
} = require('./src/database/connection.js');
const Utilizador = require('./src/models/user.js');
const { erroPalavraPasse } = require('./src/validation/password.js');

async function principal() {
  const email = process.env.ADMIN_EMAIL;
  const nomeUtilizador = process.env.ADMIN_USERNAME;
  const palavraPasse = process.env.ADMIN_PASSWORD;
  const nome = process.env.ADMIN_NAME || 'Administração';
  try {
    if (
      !email ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      !nomeUtilizador ||
      !/^\w{3,30}$/.test(nomeUtilizador)
    )
      throw new Error(
        'Configura ADMIN_EMAIL e ADMIN_USERNAME no ambiente.',
      );
    const erroPassword = erroPalavraPasse(palavraPasse);
    if (erroPassword) throw new Error(`ADMIN_PASSWORD: ${erroPassword}`);
    await ligarBaseDados();
    if (
      (await Utilizador.procurarPorEmail(email)) ||
      (await Utilizador.procurarPorNomeUtilizador(nomeUtilizador))
    )
      throw new Error('A conta já existe. Nenhuma conta foi promovida ou alterada.');
    const utilizador = await Utilizador.criar({
      name: nome,
      username: nomeUtilizador,
      email,
      password: palavraPasse,
    });

    await transacao(
      async () =>
        await executar("UPDATE utilizadores SET papel = 'ADMIN' WHERE id = $1", [utilizador.id]),
    );
    console.log('Conta de administração criada.');
  } catch (erro) {
    console.error(erro.message);
    process.exitCode = 1;
  } finally {
    await fecharBaseDados();
  }
}

principal().catch((erro) => {
  console.error(erro.message);
  process.exitCode = 1;
});
