const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createHash, randomBytes } = require('node:crypto');
const { mkdtemp, readFile, readdir, rm } = require('node:fs/promises');
const { basename, dirname, join, resolve } = require('node:path');
const { tmpdir } = require('node:os');
const { createServer } = require('node:net');
const { Client, Pool } = require('pg');

async function obterPorta() {
  const servidor = createServer();
  await new Promise((resolver, rejeitar) => {
    servidor.once('error', rejeitar);
    servidor.listen(0, '127.0.0.1', resolver);
  });
  const { port } = servidor.address();
  await new Promise((resolver, rejeitar) => servidor.close((erro) => erro ? rejeitar(erro) : resolver()));
  return port;
}

async function criarBaseLegada(client) {
  const diretorio = join(__dirname, '../src/database/migrations');
  await client.query('CREATE TABLE nexo_migrations (name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())');
  const ficheiros = (await readdir(diretorio)).filter((nome) => /^00[1-8]_/.test(nome)).sort();
  for (const nome of ficheiros) {
    const sql = await readFile(join(diretorio, nome), 'utf8');
    await client.query(sql);
    await client.query('INSERT INTO nexo_migrations (name, checksum) VALUES ($1, $2)', [
      nome, createHash('sha256').update(sql).digest('hex'),
    ]);
  }
}

async function inserirDadosLegados(client) {
  const data = '2026-01-02T03:04:05.000Z';
  await client.query(
    "INSERT INTO utilizadores (id, email, nome_utilizador, hash_palavra_passe, nome, criado_em, atualizado_em) VALUES ('aluno', 'aluno@example.test', 'aluno', 'valor-de-teste', 'Aluno Teste', $1, $1)",
    [data],
  );
  await client.query("INSERT INTO perfis (id, id_utilizador, website, github, e_publico) VALUES ('perfil', 'aluno', 'https://example.test/', 'https://github.com/original', 0)");
  await client.query("INSERT INTO ligacoes_sociais_perfil VALUES ('aluno', '{\"github\":\"https://github.com/atual\"}')");
  await client.query(
    "INSERT INTO cursos (id, titulo, slug, descricao, categoria, preco, id_criador, resultados_aprendizagem, requisitos, documentos, criado_em, atualizado_em) VALUES ('curso', 'Curso Teste', 'curso', 'Descrição', 'categoria-legada', 2.45, 'aluno', '[\"A\",\"B\"]', 'Requisito antigo', $1, $2, $2), ('outro', 'Outro Curso', 'outro', 'Descrição', '', 0, 'aluno', NULL, NULL, NULL, $2, $2)",
    [JSON.stringify([{ id: 'pdf', title: 'Ficheiro', fileName: 'teste.txt', type: 'TXT', url: 'data:text/plain;base64,SGVsbG8=' }, { title: 'Ligação', url: 'https://example.test/ficheiro' }]), data],
  );
  await client.query("INSERT INTO modulos_curso (id, id_curso, titulo) VALUES ('modulo', 'curso', 'Módulo'), ('outro-modulo', 'outro', 'Outro módulo')");
  const questionario = {
    title: 'Teste de escolha múltipla', pontuacaoAprovacao: 80,
    questions: [{ id: 'q1', type: 'multiple', question: 'Escolher A e B', options: [
      { id: 'a', text: 'A', isCorrect: true }, { id: 'b', text: 'B', isCorrect: true },
      { id: 'c', text: 'C', isCorrect: false },
    ] }],
  };
  await client.query(
    "INSERT INTO aulas (id, id_modulo, titulo, tipo, conteudo) VALUES ('quiz', 'modulo', 'Quiz', 'quiz', $1), ('aula', 'outro-modulo', 'Leitura', 'text', 'Texto')",
    [JSON.stringify(questionario)],
  );
  await client.query(
    "INSERT INTO inscricoes (id, id_utilizador, id_curso, inscrito_em, percentagem_progresso) VALUES ('inscricao', 'aluno', 'curso', $1, 24)",
    [data],
  );
  await client.query(
    "INSERT INTO submissoes_questionario (id, id_utilizador, id_aula, respostas, resultado, nota, aprovado, pendente, criado_em) VALUES ('submissao', 'aluno', 'quiz', '{\"q1\":[\"a\",\"b\"]}', '{\"score\":100,\"passed\":true,\"pendingTeacherReviewCount\":0,\"results\":[]}', 100, 1, 0, $1)",
    [data],
  );
  await client.query("INSERT INTO espacos (id, nome, slug, categoria, id_proprietario, total_membros, criado_em) VALUES ('espaco', 'Espaço', 'espaco', 'categoria-legada', 'aluno', 9, $1)", [data]);
  await client.query("INSERT INTO membros_espacos (id, id_utilizador, id_espaco, aderiu_em) VALUES ('membro', 'aluno', 'espaco', $1)", [data]);
  await client.query("INSERT INTO canais (id, id_espaco, nome, tipo, e_voz) VALUES ('canal', 'espaco', 'Chamada', 'text', 1)");
  await client.query("INSERT INTO mensagens (id, id_canal, id_utilizador, conteudo, anexos, criado_em, atualizado_em) VALUES ('mensagem', 'canal', 'aluno', 'Mensagem', '[{\"url\":\"https://example.test/ficheiro\"}]', $1, $1)", [data]);
}

test('migrar o esquema anterior para o modelo normalizado e conservar os dados', { timeout: 90000 }, async () => {
  const { default: Postgres } = await import('embedded-postgres');
  const pasta = await mkdtemp(join(tmpdir(), 'nexo-normalizacao-'));
  const password = randomBytes(32).toString('hex');
  const porta = await obterPorta();
  const url = 'postgresql://nexo:' + password + '@127.0.0.1:' + porta + '/postgres';
  const base = new Postgres({
    databaseDir: join(pasta, 'postgres'), user: 'nexo', password, port: porta,
    authMethod: 'scram-sha-256', autoRehydrateSymlinks: true,
    initdbFlags: ['--locale=C', '--encoding=UTF8'],
    postgresFlags: ['-c', 'listen_addresses=127.0.0.1'], onLog: () => {},
  });
  const client = new Client({ connectionString: url });
  const ambiente = { ...process.env };
  let ligada = false;
  let fecharBaseDados;
  try {
    await base.initialise();
    await base.start();
    ligada = true;
    await base.createDatabase('nexo_instalacao');
    const instalacao = new Pool({ connectionString: url.replace(/\/postgres$/, '/nexo_instalacao') });
    try {
      const { executarMigracoes } = require('../src/database/schema.js');
      await assert.rejects(executarMigracoes(instalacao, 'inexistente'), /não está acessível/);
      assert.equal((await instalacao.query("SELECT to_regclass('nexo_migrations') AS tabela")).rows[0].tabela, null);

      await Promise.all([
        executarMigracoes(instalacao, 'public'),
        executarMigracoes(instalacao, 'public'),
      ]);
      const { rows } = await instalacao.query('SELECT name FROM nexo_migrations ORDER BY name');
      const nomes = (await readdir(join(__dirname, '../src/database/migrations')))
        .filter((nome) => nome.endsWith('.sql'))
        .sort();
      assert.deepEqual(rows.map(({ name }) => name), nomes);
    } finally {
      await instalacao.end();
    }

    await client.connect();
    await criarBaseLegada(client);
    await inserirDadosLegados(client);
    Object.assign(process.env, { DATABASE_URL: url, DATABASE_SCHEMA: 'public', PGSSL: 'false' });
    const connection = require('../src/database/connection.js');
    fecharBaseDados = connection.fecharBaseDados;
    await connection.ligarBaseDados();
    await connection.ligarBaseDados();

    assert.equal((await client.query("SELECT to_regclass('confirmacoes_email') AS tabela")).rows[0].tabela, null);

    const metricasAntigas = await client.query(
      `SELECT column_name FROM information_schema.columns
       WHERE table_schema = 'public'
         AND column_name IN ('meta_diaria_minutos', 'minutos_hoje', 'minutos_totais',
           'tempo_gasto_segundos', 'mostrar_estatisticas', 'objetivoDiarioMinutos',
           'minutosHoje', 'minutosTotais', 'tempoGastoSegundos', 'mostrarEstatisticas',
           'dailyGoalMinutes', 'minutesToday', 'totalMinutes', 'timeSpentSeconds', 'showStats')`,
    );
    assert.deepEqual(metricasAntigas.rows, []);

    const camposSemUso = await client.query(
      `SELECT table_name, column_name FROM information_schema.columns
       WHERE table_schema = 'public'
         AND ((table_name, column_name) IN (
           ('perfis', 'mostrar_insignias'), ('perfis', 'mostrar_classificacao'),
           ('perfis', 'mostrar_sequencia'), ('perfis', 'posicao_banner'),
           ('espacos', 'posicao_banner'), ('cursos', 'destaque'),
           ('categorias', 'descricao'), ('categorias', 'icone'), ('certificados', 'pontuacao'),
           ('aulas', 'recompensa_xp'), ('questionarios', 'recompensa_xp')
         ) OR table_name IN ('denuncias', 'tentativas_quiz', 'tokens_recuperacao_palavra_passe'))`,
    );
    assert.deepEqual(camposSemUso.rows, []);

    const soma = await client.query("SELECT pg_typeof(criado_em)::text AS momento, pg_typeof(esta_suspenso)::text AS flag FROM utilizadores");
    assert.deepEqual(soma.rows, [{ momento: 'timestamp with time zone', flag: 'boolean' }]);
    const curso = await client.query("SELECT category, price, \"eGratuito\", documents FROM consulta_cursos WHERE id = 'curso'");
    assert.equal(Number(curso.rows[0].price), 2.45);
    assert.equal(curso.rows[0].category, 'categoria-legada');
    assert.equal(curso.rows[0].eGratuito, 0);
    assert.equal(JSON.parse(curso.rows[0].documents)[0].url, 'data:text/plain;base64,SGVsbG8=');
    assert.deepEqual((await client.query("SELECT tamanho_bytes, tipo_mime FROM curso_documentos WHERE id_curso='curso' AND ordem=1")).rows,
      [{ tamanho_bytes: 5, tipo_mime: 'text/plain' }]);
    assert.deepEqual((await client.query("SELECT rede,url FROM perfil_ligacoes ORDER BY rede")).rows, [
      { rede: 'github', url: 'https://github.com/atual' }, { rede: 'website', url: 'https://example.test/' },
    ]);
    assert.deepEqual((await client.query('SELECT type, "eVoz" FROM consulta_canais')).rows, [{ type: 'voice', eVoz: 1 }]);
    assert.deepEqual((await client.query('SELECT "totalMembros" FROM consulta_espacos')).rows, [{ totalMembros: 1 }]);
    assert.equal((await client.query('SELECT count(*)::int AS total FROM mensagem_anexos')).rows[0].total, 1);

    const reviews = require('../src/services/reviews.js');
    const questionario = await reviews.carregarAvaliacao('quiz');
    assert.equal(Object.hasOwn(questionario, 'recompensaExperiencia'), false);
    const respostas = { q1: ['a', 'b'] };
    const resultado = reviews.classificarAvaliacao(questionario, respostas);
    assert.equal(resultado.passed, true);
    const nova = await reviews.registarAvaliacao('aluno', questionario, respostas, resultado);
    const lido = (await client.query("SELECT respostas, resultado_completo FROM consulta_submissoes_questionario WHERE id = $1", [nova])).rows[0];
    assert.deepEqual(JSON.parse(lido.respostas), respostas);
    assert.equal(JSON.parse(lido.resultado_completo).score, 100);
    assert.equal((await client.query("SELECT count(*)::int AS total FROM resposta_opcoes WHERE id_submissao='submissao'")).rows[0].total, 2);

    assert.equal(Number((await client.query('SELECT "percentagemProgresso" FROM consulta_inscricoes')).rows[0].percentagemProgresso), 24);
    await assert.rejects(client.query("UPDATE inscricoes SET id_ultima_aula = 'aula' WHERE id = 'inscricao'"), { code: '23514' });
    const { concluirAula } = require('../src/services/progress.js');
    const conclusao = await concluirAula({ id: 'aluno' }, 'curso', 'quiz');
    assert.equal(conclusao.enrollment.percentagemProgresso, 100);
    assert.ok(conclusao.certificate.id);
    assert.equal((await client.query('SELECT count(*)::int AS total FROM inscricao_progresso_importado')).rows[0].total, 0);

    await assert.rejects(client.query("UPDATE aulas SET id_modulo = 'outro-modulo' WHERE id = 'quiz'"), { code: '23514' });
    await assert.rejects(client.query("UPDATE modulos_curso SET id_curso = 'outro' WHERE id = 'modulo'"), { code: '23514' });
    await assert.rejects(client.query("UPDATE inscricoes SET id_curso = 'outro', id_ultima_aula = NULL WHERE id = 'inscricao'"), { code: '23514' });
    await client.query("INSERT INTO modulos_curso (id, id_curso, titulo) VALUES ('modulo-novo', 'curso', 'Novo módulo')");
    await client.query("UPDATE aulas SET id_modulo = 'modulo-novo' WHERE id = 'quiz'");
    const progresso = await client.query("SELECT \"percentagemProgresso\", \"idUltimaAula\" FROM consulta_inscricoes WHERE id = 'inscricao'");
    assert.equal(Number(progresso.rows[0].percentagemProgresso), 100);
    assert.equal(progresso.rows[0].idUltimaAula, 'quiz');
  } finally {
    await fecharBaseDados?.();
    await client.end();
    if (ligada) await base.stop();
    if (ambiente.DATABASE_URL === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = ambiente.DATABASE_URL;
    if (ambiente.DATABASE_SCHEMA === undefined) delete process.env.DATABASE_SCHEMA;
    else process.env.DATABASE_SCHEMA = ambiente.DATABASE_SCHEMA;
    if (ambiente.PGSSL === undefined) delete process.env.PGSSL;
    else process.env.PGSSL = ambiente.PGSSL;
    const alvo = resolve(pasta);
    if (dirname(alvo) !== resolve(tmpdir()) || !basename(alvo).startsWith('nexo-normalizacao-'))
      throw new Error('Diretório de teste inesperado.');
    await rm(alvo, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
});
