const { assincronoParaCada } = require('../utils/asyncCollections.js');
const { consultarUm, executar, transacao, bloquearTransacao } = require('./connection.js');
const { garantirCursoCommunity } = require('../services/courseCommunity.js');
const { guardarDefinicaoQuestionario } = require('../services/quizDefinition.js');
const curriculos = require('./demoCurricula.js');
const bcrypt = require('bcryptjs');
const DEMO_PASSWORD = 'nexoDemo2026!';
const demonstracaoUtilizadores = [
  {
    id: 'demo-creator-sofia',
    email: 'sofia.almeida@example.test',
    username: 'sofia.almeida',
    name: 'Sofia Almeida',
    role: 'CREATOR',
    urlAvatar: null,
    bio: 'Formadora de desenvolvimento web e interfaces digitais.',
    location: 'Lisboa, Portugal',
    headline: 'Formadora de Desenvolvimento Web',
  },
  {
    id: 'demo-creator-miguel',
    email: 'miguel.ferreira@example.test',
    username: 'miguel.ferreira',
    name: 'Miguel Ferreira',
    role: 'CREATOR',
    urlAvatar: null,
    bio: 'Programador e formador nas áreas de JavaScript, Git e bases de dados.',
    location: 'Porto, Portugal',
    headline: 'Programador e Formador',
  },
  {
    id: 'demo-student-marta',
    email: 'marta.lopes@example.test',
    username: 'marta.lopes',
    name: 'Marta Lopes',
    role: 'STUDENT',
    urlAvatar: null,
    bio: 'A aprender desenvolvimento web e design de interfaces.',
    location: 'Braga, Portugal',
    headline: 'Estudante de Desenvolvimento Web',
  },
  {
    id: 'demo-student-diogo',
    email: 'diogo.costa@example.test',
    username: 'diogo.costa',
    name: 'Diogo Costa',
    role: 'STUDENT',
    urlAvatar: null,
    bio: 'Interessado em programação, automação e tecnologia.',
    location: 'Coimbra, Portugal',
    headline: 'Estudante de Tecnologia',
  },
  {
    id: 'demo-student-beatriz',
    email: 'beatriz.martins@example.test',
    username: 'beatriz.martins',
    name: 'Beatriz Martins',
    role: 'STUDENT',
    urlAvatar: null,
    bio: 'A desenvolver competências em programação e dados.',
    location: 'Aveiro, Portugal',
    headline: 'Estudante de Programação',
  },
  {
    id: 'demo-student-joao',
    email: 'joao.neves@example.test',
    username: 'joao.neves',
    name: 'João Neves',
    role: 'STUDENT',
    urlAvatar: null,
    bio: 'A explorar JavaScript, Python e ferramentas de colaboração.',
    location: 'Viseu, Portugal',
    headline: 'Estudante Full Stack',
  },
  {
    id: 'demo-student-ines',
    email: 'ines.carvalho@example.test',
    username: 'ines.carvalho',
    name: 'Inês Carvalho',
    role: 'STUDENT',
    urlAvatar: null,
    bio: 'Interessada em criação de produtos digitais e tecnologia.',
    location: 'Faro, Portugal',
    headline: 'Estudante de Produtos Digitais',
  },
  {
    id: 'demo-student-rafael',
    email: 'rafael.moreira@example.test',
    username: 'rafael.moreira',
    name: 'Rafael Moreira',
    role: 'STUDENT',
    urlAvatar: null,
    bio: 'A reforçar fundamentos de programação e bases de dados.',
    location: 'Leiria, Portugal',
    headline: 'Estudante de Engenharia de Software',
  },
];
const demonstracaoCursos = [
  {
    id: 'demo-course-html-css',
    idFormador: 'demo-creator-sofia',
    title: 'HTML e CSS: páginas responsivas',
    slug: 'demo-html-css-paginas-responsivas',
    category: 'programming',
    difficulty: 'Iniciante',
    description: 'Aprenda a estruturar páginas web e a criar layouts responsivos com HTML e CSS.',
    urlMiniatura:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&auto=format&fit=crop&q=80',
    duracaoHoras: 3.5,
    price: 0,
    eGratuito: 1,
    module: 'Fundamentos de HTML e CSS',
    lessons: [
      ['Estrutura de uma página HTML', 'UB1O30fR-EE', 15],
      ['Estilos e layouts com CSS', 'yfoY53QXEnI', 18],
    ],
  },
  {
    id: 'demo-course-javascript',
    idFormador: 'demo-creator-miguel',
    title: 'JavaScript: fundamentos e interação',
    slug: 'demo-javascript-fundamentos-interacao',
    category: 'programming',
    difficulty: 'Iniciante',
    description:
      'Domine os conceitos base de JavaScript e transforme páginas estáticas em experiências interativas.',
    urlMiniatura:
      'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=900&auto=format&fit=crop&q=80',
    duracaoHoras: 4.0,
    price: 0,
    eGratuito: 1,
    module: 'Primeiros passos com JavaScript',
    lessons: [
      ['Sintaxe e primeiros programas', 'hdI2bqOjy3c', 17],
      ['Variáveis, funções e lógica', 'W6NZfCO5SIk', 18],
    ],
  },
  {
    id: 'demo-course-python',
    idFormador: 'demo-creator-sofia',
    title: 'Python para principiantes',
    slug: 'demo-python-para-principiantes',
    category: 'programming',
    difficulty: 'Iniciante',
    description:
      'Comece a programar com Python através de exemplos, exercícios e pequenos projetos.',
    urlMiniatura:
      'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=900&auto=format&fit=crop&q=80',
    duracaoHoras: 5.0,
    price: 0,
    eGratuito: 1,
    module: 'Introdução à programação com Python',
    lessons: [
      ['Primeiros passos em Python', '_uQrJ0TkZlc', 20],
      ['Tipos de dados e estruturas de controlo', 'rfscVS0vtbw', 22],
    ],
  },
  {
    id: 'demo-course-git',
    idFormador: 'demo-creator-miguel',
    title: 'Git e GitHub na prática',
    slug: 'demo-git-github-na-pratica',
    category: 'programming',
    difficulty: 'Iniciante',
    description:
      'Aprenda a controlar versões, organizar alterações e colaborar em projetos com Git e GitHub.',
    urlMiniatura:
      'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=900&auto=format&fit=crop&q=80',
    duracaoHoras: 2.5,
    price: 0,
    eGratuito: 1,
    module: 'Controlo de versões essencial',
    lessons: [
      ['Repositórios, commits e histórico', 'RGOj5yH7evk', 16],
      ['Branches e colaboração no GitHub', '8JJ101D3knE', 15],
    ],
  },
  {
    id: 'demo-course-sql',
    idFormador: 'demo-creator-miguel',
    title: 'SQL e bases de dados relacionais',
    slug: 'demo-sql-bases-dados-relacionais',
    category: 'data',
    difficulty: 'Iniciante',
    description:
      'Consulte e organize dados com SQL, desde as primeiras consultas até relações entre tabelas.',
    urlMiniatura:
      'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=900&auto=format&fit=crop&q=80',
    duracaoHoras: 3.0,
    price: 29,
    eGratuito: 0,
    module: 'Consultas e relações em SQL',
    lessons: [
      ['Consultas SELECT e filtros', 'HXV3zeQKqGY', 20],
      ['Junções e relações entre tabelas', 'p3qvj9hO_Bo', 18],
    ],
  },
];

const praticas = {
  'demo-course-html-css': {
    modo: 'instant', modulo: 'Construir e testar uma página',
    artigo: ['Do HTML ao layout', 'Usa um cabeçalho, um elemento main e um rodapé. Dentro de main, agrupa os cartões com CSS Grid. Começa por uma coluna e acrescenta colunas quando houver espaço.'],
    recurso: ['Lista de verificação para telemóvel', 'Testa a página a 320, 768 e 1440 px. Navega com Tab e confirma que o foco está visível. Experimenta ampliar o texto e verifica se aparece scroll horizontal.'],
    pergunta: ['Que abordagem ajuda a criar um layout responsivo?', 'Começar por uma coluna e ajustar com a largura disponível', 'Definir uma largura fixa para todos os ecrãs', 'Esconder o conteúdo em telemóvel'],
    projeto: ['Criar uma página de portefólio', 'Cria uma página com cabeçalho, três projetos e contactos. Deve funcionar a 320 px e ser navegável por teclado. Entrega uma ligação para a página ou para o repositório, com instruções para a abrir.'],
  },
  'demo-course-javascript': {
    modo: 'sequential', modulo: 'Interação sem recarregar a página',
    artigo: ['Estado e eventos', 'Guarda a lista de tarefas num array. Ao submeter o formulário, impede a navegação, valida o texto e atualiza o array. Depois redesenha a lista a partir desse estado.'],
    recurso: ['Casos para testar um formulário', 'Testa um valor vazio, espaços no início e no fim, remoção da última tarefa e recarregamento da página. Confirma que as tarefas são acrescentadas uma única vez.'],
    pergunta: ['Que método evita a submissão normal de um formulário tratado em JavaScript?', 'event.preventDefault()', 'event.stopPropagation()', 'Array.filter()'],
    projeto: ['Construir uma lista de tarefas', 'Permite adicionar, concluir e remover tarefas. Guarda a lista no armazenamento local e mostra uma mensagem quando o campo estiver vazio. Entrega uma demonstração ou um repositório com quatro casos de teste.'],
  },
  'demo-course-python': {
    modo: 'modules', modulo: 'Trabalhar com dados de um ficheiro',
    artigo: ['Ler e organizar registos', 'Abre o ficheiro com with e indica a codificação UTF-8. Usa csv.DictReader para ler os cabeçalhos. Converte os valores numéricos antes de somar e trata as linhas incompletas em separado.'],
    recurso: ['Dados para praticar', 'Cria um CSV com o cabeçalho categoria,valor e três linhas: livros,12; livros,8; material,5. O resultado deve apresentar 20 para livros e 5 para material. Usa uma linha por registo.'],
    pergunta: ['Porquê abrir um ficheiro com with?', 'Para o fechar automaticamente no fim do bloco', 'Para converter todos os campos em números', 'Para ordenar os registos do CSV'],
    projeto: ['Relatório de despesas por categoria', 'Lê um CSV, agrega despesas por categoria e apresenta os totais. Indica o número de linhas inválidas. Entrega o script, um CSV de exemplo e o resultado esperado.'],
  },
  'demo-course-git': {
    modo: 'modules', modulo: 'Colaborar numa alteração',
    artigo: ['Da tarefa ao pedido de revisão', 'Parte do ramo principal atualizado. Cria um ramo para a tarefa, faz commits pequenos e inclui instruções de teste no pedido de revisão. Mantém alterações independentes em pedidos separados.'],
    recurso: ['Lista de verificação para revisão', 'Antes de enviar: revê git diff, confirma que os testes passam e verifica que o histórico só contém ficheiros necessários. Inclui no pedido uma descrição breve e os passos de verificação.'],
    pergunta: ['O que mostra git diff antes de git add?', 'As alterações locais ainda fora da área de preparação', 'Os ramos existentes no servidor', 'Os utilizadores com acesso ao repositório'],
    projeto: ['Simular uma revisão de código', 'Cria um ramo, regista duas alterações em commits separados e abre um pedido de revisão com contexto e testes. Entrega a ligação ou uma captura que mostre o historial e a descrição do pedido.'],
  },
  'demo-course-sql': {
    modo: 'sequential', modulo: 'Responder a perguntas com SQL',
    artigo: ['Da junção ao total', 'Identifica primeiro a chave que liga as tabelas. Usa LEFT JOIN quando queres conservar linhas sem correspondência. Depois agrupa pelo identificador da entidade e agrega os valores com SUM ou COUNT.'],
    recurso: ['Esquema de exercício', 'Usa clientes(id, nome) e encomendas(id, cliente_id, valor). Inclui um cliente sem encomendas e outro com duas. Testa se o relatório inclui ambos e se a soma está correta.'],
    pergunta: ['Que junção inclui todos os clientes mesmo sem encomendas?', 'LEFT JOIN de clientes para encomendas', 'INNER JOIN de clientes para encomendas', 'CROSS JOIN sem condição'],
    projeto: ['Relatório de encomendas', 'Cria as tabelas, insere dados e escreve duas consultas: total por cliente, incluindo clientes sem encomendas, e as três maiores encomendas. Entrega o ficheiro SQL e os resultados esperados.'],
  },
};

function criarPergunta(id, [enunciado, correta, alternativa, outra, explicacao], posicao) {
  const opcoes = [alternativa, outra];
  opcoes.splice(posicao % 3, 0, correta);
  return {
    id,
    type: 'single',
    question: enunciado,
    explanation: explicacao,
    options: opcoes.map((text, indice) => ({ id: `${id}-opcao-${indice + 1}`, text, isCorrect: indice === posicao % 3 })),
  };
}

function artigoComLista(markdown, passos = [], dica = '') {
  return JSON.stringify({
    markdown,
    calloutText: dica,
    checklist: passos.map((text, indice) => ({ id: `passo-${indice + 1}`, text })),
  });
}

function documentosDoCurso(curso, curriculo, projeto) {
  const guia = [curso.title, curriculo.descricao, 'Objetivos', ...curriculo.objetivos.map((o) => `• ${o}`),
    'Requisitos', ...curriculo.requisitos.map((o) => `• ${o}`), 'Preparação', curriculo.preparacao].join('\n\n');
  const exercicios = curriculo.modulos.map(({ titulo, exercicio: [nome, tarefa, resultado] }) =>
    `${titulo}\n${nome}\n\n${tarefa}\n\nResultado esperado\n${resultado}`).join('\n\n──────────\n\n');
  const solucoes = curriculo.modulos.map(({ titulo, exercicio: [nome, , resultado, resposta], perguntas }) =>
    `${titulo}\n${nome}\n\n${resposta}\n\n${resultado}\n\n${perguntas.map(([pergunta, correta, , , explicacao]) =>
      `${pergunta}\n${correta}. ${explicacao}`).join('\n\n')}`).join('\n\n──────────\n\n');
  return [
    ['Guia de estudo', 'guia-do-curso.txt', guia],
    ['Caderno de exercícios', 'exercicios.txt', exercicios],
    ['Resoluções e explicações', 'resolucoes.txt', solucoes],
    ['Enunciado e critérios do projeto', 'projeto-final.txt', `${curriculo.projeto[0]}\n\n${projeto}`],
    ...curriculo.ficheiros,
  ].map(([title, fileName, texto]) => ({
    id: `${curso.id}-material-${fileName}`,
    title,
    fileName,
    type: fileName.split('.').at(-1).toUpperCase(),
    sizeBytes: Buffer.byteLength(texto, 'utf8'),
    url: `data:text/plain;base64,${Buffer.from(texto, 'utf8').toString('base64')}`,
  }));
}

async function configurarComunidade(curso, guardado) {
  if (guardado.id_espaco) return;
  const espaco = await garantirCursoCommunity({ id: guardado.id_criador, role: 'CREATOR' }, curso.id);
  const canais = [
    ['avisos', 'text', 'announcement', 'Datas, orientações e novidades da turma.'],
    ['geral', 'text', 'discussion', 'Apresenta-te e partilha o que estás a construir.'],
    ['duvidas', 'qa', 'qa', 'Coloca aqui as dúvidas dos exercícios e do projeto final.'],
    ['projetos', 'showcase', 'discussion', 'Partilha as tuas entregas para receber comentários da turma.'],
    ['sala-de-estudo', 'voice', 'discussion', 'Espaço para estudar em conjunto e discutir as soluções.'],
  ];
  for (const [indice, [nome, tipo, modo, topico]] of canais.entries()) {
    await executar(
      `INSERT INTO canais (id, id_espaco, nome, tipo, topico, indice_ordem, esta_bloqueado, modo_acesso, modo_voz)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'open') ON CONFLICT DO NOTHING`,
      [`${espaco}-${nome}`, espaco, nome, tipo, topico, indice, modo === 'announcement', modo],
    );
  }
}

async function ampliarCurso(curso, curriculo, pratica, questionarioBase, { inserirModulo, inserirAula, agora }) {
  const primeiroModulo = `${curso.id}-module-1`;
  const moduloFinal = `${curso.id}-module-review`;
  const novoModulo = `${curso.id}-module-3`;
  await bloquearTransacao(`course-community:${curso.id}`);
  const cursoGuardado = await consultarUm(
    `SELECT id_criador, id_espaco, nexo_documentos_curso(id) AS documentos,
      nexo_textos_curso(id, 'objetivo') AS objetivos, nexo_textos_curso(id, 'requisito') AS requisitos,
      EXISTS (SELECT 1 FROM modulos_curso WHERE id = $2) AS ampliado
      FROM cursos WHERE id = $1 FOR UPDATE`,
    [curso.id, novoModulo],
  );
  if (cursoGuardado.ampliado) return;

  const projeto = [curriculo.projeto[1], 'O que entregar',
    'Submete uma ligação que o formador possa abrir. Junta as instruções, os resultados esperados e as verificações que realizaste.',
    'Critérios de avaliação', ...curriculo.rubrica.map((texto) => `• ${texto}`)].join('\n\n');
  const materiais = documentosDoCurso(curso, curriculo, projeto);
  let documentosExistentes;
  try { documentosExistentes = JSON.parse(cursoGuardado.documentos || '[]'); } catch { documentosExistentes = null; }
  const documentos = Array.isArray(documentosExistentes)
    ? [...documentosExistentes, ...materiais.filter((novo) => !documentosExistentes.some((antigo) => antigo?.id === novo.id))]
    : null;
  await executar(
    `UPDATE cursos SET descricao = CASE WHEN descricao = $2 THEN $3 ELSE descricao END,
       atualizado_em = $4 WHERE id = $1`,
    [curso.id, curso.description, curriculo.descricao, agora],
  );
  await executar('SELECT nexo_guardar_materiais_curso($1, $2, $3, $4)', [
    curso.id,
    cursoGuardado.objetivos ? null : JSON.stringify(curriculo.objetivos),
    cursoGuardado.requisitos ? null : JSON.stringify(curriculo.requisitos),
    documentos && JSON.stringify(documentos),
  ]);

  for (const [indice, [titulo]] of curso.lessons.entries()) {
    await executar('UPDATE aulas SET conteudo = $2 WHERE id = $1 AND conteudo = $3',
      [`${curso.id}-lesson-${indice + 1}`, curriculo.videos[indice], `Vídeo de demonstração sobre ${titulo.toLowerCase()}.`]);
  }

  await executar('UPDATE modulos_curso SET indice_ordem = 5 WHERE id = $1 AND indice_ordem = 2', [moduloFinal]);
  await inserirAula(`${primeiroModulo}-setup`, primeiroModulo, 'Preparação e plano de estudo', artigoComLista(curriculo.preparacao, curriculo.requisitos), null, 10, 2, 'text');

  for (const [indice, modulo] of curriculo.modulos.entries()) {
    const idModulo = `${curso.id}-module-${indice + 3}`;
    const [exercicio, tarefa, resultado] = modulo.exercicio;
    const checkpoint = {
      title: 'Verificar a aprendizagem',
      description: 'Responde às três perguntas. Revê a explicação de cada resposta antes de avançar.',
      pontuacaoAprovacao: 66,
      questions: modulo.perguntas.map((pergunta, posicao) => criarPergunta(`${idModulo}-q${posicao + 1}`, pergunta, indice + posicao)),
    };
    await inserirModulo(idModulo, curso.id, modulo.titulo, tarefa, indice + 2, 'sequential');
    await inserirAula(`${idModulo}-article`, idModulo, 'Conceitos e exemplo guiado', artigoComLista(modulo.artigo, modulo.passos, modulo.exercicio[3]), null, 15, 0, 'text');
    await inserirAula(`${idModulo}-exercise`, idModulo, exercicio, `${tarefa}\n\nResultado esperado\n${resultado}\n\nEncontras o enunciado e a resolução nos materiais do curso.`, null, 20, 1, 'resource');
    await inserirAula(`${idModulo}-quiz`, idModulo, checkpoint.title, JSON.stringify(checkpoint), null, 8, 2, 'quiz');
  }

  const finalBase = JSON.parse(questionarioBase);
  const perguntasFinais = [...curriculo.modulos.map((modulo, indice) => modulo.perguntas[indice]), curriculo.modulos[2].perguntas[0]];
  const final = {
    ...finalBase,
    description: 'Responde às cinco perguntas de revisão. Precisas de pelo menos 70% para passar ao projeto.',
    questions: [...finalBase.questions, ...perguntasFinais.map((pergunta, indice) => criarPergunta(`${moduloFinal}-q${indice + 2}`, pergunta, indice))],
  };
  const idQuestionarioFinal = `${moduloFinal}-quiz`;
  const ampliou = await executar(
    `UPDATE aulas SET duracao_minutos = 12 WHERE id = $1
      AND nexo_questionario_aula(id) @> $2::jsonb
      AND jsonb_array_length(nexo_questionario_aula(id)->'questions') = 1`,
    [idQuestionarioFinal, questionarioBase],
  );
  if (ampliou.changes) await guardarDefinicaoQuestionario(idQuestionarioFinal, JSON.stringify(final));
  await executar('UPDATE aulas SET titulo = $2, conteudo = $3, duracao_minutos = 45 WHERE id = $1 AND conteudo = $4',
    [`${moduloFinal}-project`, curriculo.projeto[0], projeto, pratica.projeto[1]]);

  await executar(
    `UPDATE cursos SET duracao_horas = (SELECT ROUND(SUM(a.duracao_minutos) / 60.0, 1)
      FROM aulas a JOIN modulos_curso m ON m.id = a.id_modulo WHERE m.id_curso = $1)
      WHERE id = $1 AND duracao_horas = $2`,
    [curso.id, curso.duracaoHoras],
  );

  if (curriculo.comunidade) await configurarComunidade(curso, cursoGuardado);
}

async function prepararDadosDemonstracao({ idFormadorResponsavel: formadorId } = {}) {
  if (process.env.NODE_ENV === 'production')
    throw new Error('Demonstração indisponível em produção.');
  if (
    formadorId &&
    !(await consultarUm(
      "SELECT id FROM utilizadores WHERE id = $1 AND papel IN ('ADMIN', 'CREATOR')",
      [formadorId],
    ))
  )
    throw new Error('O responsável pelos cursos tem de ser formador ou administrador.');
  const agora = new Date().toISOString();
  const palavraPasseResumo = bcrypt.hashSync(DEMO_PASSWORD, 12);

  return await transacao(async () => {
    const inserirUtilizador = async (...parametros) =>
      await executar(
        `INSERT INTO utilizadores (id, email, nome_utilizador, hash_palavra_passe, nome, papel, url_avatar, biografia, localizacao, esta_suspenso, criado_em, atualizado_em)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, false, $10, $11) ON CONFLICT DO NOTHING`,
        parametros,
      );
    const inserirPerfil = async (...parametros) =>
      await executar(
        `INSERT INTO perfis (id, id_utilizador, titulo_perfil, e_publico, preferencia_tema)
      VALUES ($1, $2, $3, true, 'light') ON CONFLICT DO NOTHING`,
        parametros,
      );

    await assincronoParaCada(demonstracaoUtilizadores, async (utilizador) => {
      await inserirUtilizador(
        utilizador.id,
        utilizador.email,
        utilizador.username,
        palavraPasseResumo,
        utilizador.name,
        utilizador.role,
        utilizador.urlAvatar,
        utilizador.bio,
        utilizador.location,
        agora,
        agora,
      );
      await inserirPerfil(`prof-${utilizador.id}`, utilizador.id, utilizador.headline);
    });
    await executar(
      `INSERT INTO categorias (id, nome, slug)
      VALUES ('cat-data-demo', 'Dados & Bases de Dados', 'data') ON CONFLICT DO NOTHING`,
      [],
    );

    const inserirCurso = async (...parametros) =>
      await executar(
        `INSERT INTO cursos (id, titulo, slug, descricao, categoria, dificuldade, url_miniatura, url_banner, preco, e_publicado, estado_aprovacao, duracao_horas, idioma, id_criador, id_espaco, criado_em, atualizado_em)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true, 'APPROVED', $10, 'Português', $11, NULL, $12, $13) ON CONFLICT DO NOTHING`,
        parametros,
      );
    const inserirModulo = async (...parametros) =>
      await executar(
        `INSERT INTO modulos_curso (id, id_curso, titulo, descricao, indice_ordem, modo_desbloqueio)
      VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING`,
        parametros,
      );
    const inserirAula = async (id, modulo, titulo, conteudo, url, duracao, ordem, tipo) => {
      const resultado = await executar(
        `INSERT INTO aulas (id, id_modulo, titulo, tipo, conteudo, url_video, duracao_minutos, indice_ordem)
      VALUES ($1, $2, $3, $8, $4, $5, $6, $7) ON CONFLICT DO NOTHING`,
        [id, modulo, titulo, tipo === 'quiz' ? null : conteudo, url, duracao, ordem, tipo],
      );
      if (resultado.changes && tipo === 'quiz') await guardarDefinicaoQuestionario(id, conteudo);
    };

    await assincronoParaCada(demonstracaoCursos, async (curso) => {
      await inserirCurso(
        curso.id,
        curso.title,
        curso.slug,
        curso.description,
        curso.category,
        curso.difficulty,
        curso.urlMiniatura,
        curso.urlMiniatura,
        curso.price,
        curso.duracaoHoras,
        formadorId && curso.id === 'demo-course-html-css' ? formadorId : curso.idFormador,
        agora,
        agora,
      );

      const moduloId = `${curso.id}-module-1`;

      await inserirModulo(moduloId, curso.id, curso.module, curso.description, 0, 'instant');
      await assincronoParaCada(curso.lessons, async ([titulo, YouTubeId, duracaoMin], indice) => {
        await inserirAula(
          `${curso.id}-lesson-${indice + 1}`,
          moduloId,
          titulo,
          `Vídeo de demonstração sobre ${titulo.toLowerCase()}.`,
          `https://www.youtube.com/watch?v=${YouTubeId}`,
          duracaoMin,
          indice,
          'video',
        );
      });

      const pratica = praticas[curso.id];
      const praticaId = `${curso.id}-module-practice`;
      const avaliacaoId = `${curso.id}-module-review`;
      await executar(
        `UPDATE cursos SET modo_progressao = $2 WHERE id = $1 AND modo_progressao = 'instant'
          AND NOT EXISTS (SELECT 1 FROM modulos_curso WHERE id = $3)`,
        [curso.id, pratica.modo, praticaId],
      );
      await inserirModulo(praticaId, curso.id, pratica.modulo, 'Aplica o que aprendeste a um exercício prático.', 1, 'sequential');
      await inserirModulo(avaliacaoId, curso.id, 'Avaliação e projeto', 'Verifica a compreensão e entrega um trabalho para avaliação.', 2, 'sequential');
      const [enunciado, ...respostas] = pratica.pergunta;
      const questionario = JSON.stringify({
        title: 'Revisão de conhecimentos',
        description: 'Escolhe a resposta correta antes de passares ao projeto.',
        pontuacaoAprovacao: 70,
        questions: [{
          id: `${curso.id}-question-1`,
          question: enunciado,
          type: 'single',
          options: [respostas[1], respostas[0], respostas[2]].map((opcao, indice) => ({
            id: `opcao-${indice + 1}`,
            text: opcao,
            isCorrect: indice === 1,
          })),
        }],
      });
      await inserirAula(`${praticaId}-article`, praticaId, ...pratica.artigo, null, 12, 0, 'text');
      await inserirAula(`${praticaId}-resource`, praticaId, ...pratica.recurso, null, 8, 1, 'resource');
      await inserirAula(`${avaliacaoId}-quiz`, avaliacaoId, 'Revisão de conhecimentos', questionario, null, 5, 0, 'quiz');
      await inserirAula(`${avaliacaoId}-project`, avaliacaoId, ...pratica.projeto, null, 30, 1, 'project');
      await ampliarCurso(curso, curriculos[curso.id], pratica, questionario, { inserirModulo, inserirAula, agora });
    });

    const inserirInscricao = async (...parametros) =>
      await executar(
        `INSERT INTO inscricoes (id, id_utilizador, id_curso, inscrito_em)
      VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
        parametros,
      );
    const demonstracaoInscricoes = [
      ['marta', 'demo-course-html-css'],
      ['diogo', 'demo-course-javascript'],
      ['beatriz', 'demo-course-python'],
      ['joao', 'demo-course-git'],
      ['ines', 'demo-course-sql'],
      ['rafael', 'demo-course-javascript'],
      ['marta', 'demo-course-git'],
      ['diogo', 'demo-course-sql'],
    ];

    await assincronoParaCada(demonstracaoInscricoes, async ([aluno, cursoId], indice) => {
      await inserirInscricao(
        `demo-enrollment-${indice + 1}`,
        `demo-student-${aluno}`,
        cursoId,
        agora,
      );
    });

    const cursosComTurma = demonstracaoCursos.filter(({ id }) => curriculos[id].comunidade).map(({ id }) => id);
    await executar(
      `INSERT INTO membros_espacos (id, id_utilizador, id_espaco, papel, aderiu_em)
       SELECT 'member-' || c.id_espaco || '-' || i.id_utilizador, i.id_utilizador, c.id_espaco, 'MEMBER', $2
       FROM cursos c JOIN inscricoes i ON i.id_curso = c.id
       WHERE c.id = ANY($1::text[]) AND c.id_espaco IS NOT NULL AND i.id_utilizador <> c.id_criador
       ON CONFLICT DO NOTHING`,
      [cursosComTurma, agora],
    );
  });
}

exports.prepararDadosDemonstracao = prepararDadosDemonstracao;
