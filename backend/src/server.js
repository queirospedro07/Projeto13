require('./config/environment.js');
const { validarAmbienteProducao, verificarContasProducao } = require('./config/production.js');
if (process.env.NODE_ENV === 'production') {
  const erros = validarAmbienteProducao(process.env);
  if (erros.length) throw new Error(`Configuração de produção inválida:\n${erros.join('\n')}`);
}

const http = require('http');
const { Server } = require('socket.io');
const aplicacao = require('./app.js');
const { ligarBaseDados, fecharBaseDados } = require('./database/connection.js');
const { socketCorsConfig } = require('./middleware/security.js');
const { autenticarSocket } = require('./realtime/security.js');
const { configurarSocketIO } = require('./realtime/conversationSocket.js');
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
const servidor = http.createServer(aplicacao);

const io = new Server(servidor, {
  cors: socketCorsConfig,
  maxHttpBufferSize: 128 * 1024,
  connectTimeout: 10000,
});

io.use(autenticarSocket);
configurarSocketIO(io);
aplicacao.set('io', io);

ligarBaseDados()
  .then(async () => {
    if (process.env.NODE_ENV === 'production') await verificarContasProducao();
    servidor.listen(PORT, HOST, () => {
      const porta = servidor.address().port;
      console.log(
        `Servidor NEXO a correr na porta ${porta} (${process.env.NODE_ENV || 'development'})`,
      );
      if (process.connected) process.send({ porta });
    });
  })
  .catch((erro) => {
    console.error('Erro ao ligar à base de dados:', erro.message);
    process.exit(1);
  });

let shuttingDown = false;
const tratarEncerrar = () => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('A encerrar servidor...');

  const deadline = setTimeout(() => process.exit(1), 10000);

  deadline.unref();
  io.close(async () => {
    await fecharBaseDados();
    clearTimeout(deadline);
    process.exit(0);
  });
};

process.on('SIGTERM', tratarEncerrar);
process.on('SIGINT', tratarEncerrar);
