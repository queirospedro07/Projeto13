require('./src/config/environment.js');
const { fork, spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { createServer } = require('node:net');
const path = require('node:path');

const backend = __dirname;
const frontend = path.resolve(backend, '../frontend');
const modoSeed = process.argv[2] === '--seed';
let base;
let api;
let interfaceWeb;
let aEncerrar = false;

function portaDisponivel() {
  return new Promise((resolve, reject) => {
    const reserva = createServer();
    reserva.once('error', reject);
    reserva.listen(0, '127.0.0.1', () => {
      const { port } = reserva.address();
      reserva.close((erro) => erro ? reject(erro) : resolve(port));
    });
  });
}

function portaBaseAtiva(pastaBase) {
  const ficheiro = path.join(pastaBase, 'postmaster.pid');
  let linhas;
  try {
    linhas = readFileSync(ficheiro, 'utf8').split(/\r?\n/);
    const pid = Number(linhas[0]);
    if (!Number.isSafeInteger(pid) || pid <= 0) {
      throw new Error('O PostgreSQL local ainda não publicou o identificador do processo. Tenta novamente.');
    }
    process.kill(pid, 0);
  } catch (erro) {
    if (erro.code === 'ENOENT' || erro.code === 'ESRCH') return null;
    throw erro;
  }

  const porta = Number(linhas[3]);
  if (path.resolve(linhas[1]) !== pastaBase || !Number.isInteger(porta) || porta < 1 || porta > 65535) {
    throw new Error('Não foi possível identificar a base de dados local em execução.');
  }
  if (linhas[7]?.trim() !== 'ready') {
    throw new Error('A base de dados local ainda está a arrancar. Volta a executar o comando quando estiver pronta.');
  }
  return porta;
}

async function ligarBaseLocal() {
  if (modoSeed && (process.env.DATABASE_URL || process.env.NODE_ENV === 'production')) {
    throw new Error('A opção --seed está disponível para o PostgreSQL local criado pelo start.bat.');
  }
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (process.env.NODE_ENV === 'production') throw new Error('Configura DATABASE_URL para o modo de produção.');

  const dados = process.env.NEXO_LOCAL_DATA_DIR
    ? path.resolve(backend, process.env.NEXO_LOCAL_DATA_DIR)
    : path.join(backend, 'data');
  const pastaBase = path.join(dados, 'local-postgres');
  const credencial = path.join(dados, '.local-postgres-password');
  mkdirSync(dados, { recursive: true });
  if (!existsSync(credencial)) {
    try {
      writeFileSync(credencial, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 });
    } catch (erro) {
      if (erro.code !== 'EEXIST') throw erro;
    }
  }
  const password = readFileSync(credencial, 'utf8').trim();
  if (!/^[a-f0-9]{64}$/.test(password)) throw new Error('A credencial da base de dados local é inválida.');
  const urlDaBase = (porta) => `postgresql://nexo:${password}@127.0.0.1:${porta}/postgres`;
  if (modoSeed) {
    const portaAtiva = portaBaseAtiva(pastaBase);
    if (portaAtiva) return urlDaBase(portaAtiva);
  }

  const { default: EmbeddedPostgres } = await import('embedded-postgres');
  const port = await portaDisponivel();
  let ultimoRegisto = '';
  const postgres = new EmbeddedPostgres({
    databaseDir: pastaBase,
    user: 'nexo',
    password,
    port,
    authMethod: 'scram-sha-256',
    autoRehydrateSymlinks: true,
    initdbFlags: ['--locale=C', '--encoding=UTF8'],
    postgresFlags: ['-c', 'listen_addresses=127.0.0.1'],
    onLog: (linha) => { ultimoRegisto = linha.trim(); },
    onError: (erro) => console.error('[PostgreSQL]', erro),
  });
  if (!existsSync(path.join(pastaBase, 'PG_VERSION'))) {
    console.log('A preparar a base de dados local pela primeira vez…');
    await postgres.initialise();
  }
  try {
    await postgres.start();
  } catch (erro) {
    throw new Error(erro?.message || ultimoRegisto || 'O PostgreSQL local não iniciou.');
  }
  if (aEncerrar) await postgres.stop();
  else {
    base = postgres;
    if (!modoSeed) console.log(`PostgreSQL local para pgAdmin: 127.0.0.1:${port} (base postgres, utilizador nexo)`);
  }
  return urlDaBase(port);
}

async function encerrar(codigo) {
  if (aEncerrar) return;
  aEncerrar = true;
  interfaceWeb?.kill();
  api?.kill();
  try {
    await base?.stop();
  } catch (erro) {
    console.error('Não foi possível encerrar o PostgreSQL local:', erro.message);
    codigo ||= 1;
  }
  process.exitCode = codigo;
}

function esperarApi(processo) {
  return new Promise((resolve, reject) => {
    const limite = setTimeout(() => reject(new Error('A API não ficou disponível dentro do tempo previsto.')), 90000);
    processo.once('message', ({ porta }) => {
      clearTimeout(limite);
      resolve(porta);
    });
    processo.once('error', (erro) => {
      clearTimeout(limite);
      reject(erro);
    });
    processo.once('exit', (codigo) => {
      clearTimeout(limite);
      reject(new Error(`A API terminou antes de ficar disponível (código ${codigo ?? 'desconhecido'}).`));
    });
  });
}

async function arrancar() {
  const DATABASE_URL = await ligarBaseLocal();
  if (aEncerrar) return;
  if (modoSeed) {
    const preparacao = spawn(process.execPath, [path.join(backend, 'src/database/prepare.js')], {
      cwd: backend,
      env: { ...process.env, DATABASE_URL },
      stdio: 'inherit',
    });
    const codigo = await new Promise((resolve, reject) => {
      preparacao.once('error', reject);
      preparacao.once('exit', resolve);
    });
    await encerrar(codigo ?? 1);
    return;
  }
  api = fork(path.join(backend, 'src/server.js'), [], {
    cwd: backend,
    env: { ...process.env, DATABASE_URL, HOST: '127.0.0.1', PORT: process.env.PORT || '0' },
  });
  const porta = await esperarApi(api);
  if (aEncerrar) return;
  api.once('exit', () => {
    if (!aEncerrar) {
      console.error('A API parou. A interface vai ser encerrada.');
      void encerrar(1);
    }
  });
  interfaceWeb = spawn(process.execPath, [
    path.join(frontend, 'node_modules/vite/bin/vite.js'), '--open', ...process.argv.slice(2),
  ], {
    cwd: frontend,
    stdio: 'inherit',
    env: {
      ...process.env,
      VITE_API_URL: '',
      VITE_SOCKET_URL: '',
      NEXO_DEV_API_PROXY: `http://127.0.0.1:${porta}`,
      NEXO_DEV_FIND_PORT: '1',
    },
  });
  interfaceWeb.once('exit', (codigo) => void encerrar(codigo ?? 1));
  interfaceWeb.once('error', (erro) => {
    console.error('Não foi possível arrancar a interface:', erro.message);
    void encerrar(1);
  });
}

process.once('SIGINT', () => void encerrar(0));
process.once('SIGTERM', () => void encerrar(0));
arrancar().catch((erro) => {
  if (!aEncerrar) console.error('Não foi possível arrancar o NEXO:', erro?.message || erro);
  void encerrar(1);
});
