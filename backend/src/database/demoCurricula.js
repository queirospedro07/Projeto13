const html = {
  descricao: 'Constrói um portefólio que funciona do telemóvel ao computador. Aprende a estruturar páginas com HTML, a desenhar layouts com CSS e a testar navegação por teclado antes de publicar.',
  objetivos: ['Organizar uma página com HTML semântico e uma hierarquia clara de títulos.', 'Criar cartões responsivos com CSS Grid e espaçamento consistente.', 'Testar formulários, contraste e navegação por teclado.', 'Publicar um portefólio e documentar os testes realizados.'],
  requisitos: ['Um navegador atualizado e um editor de texto.', 'Uma pasta de trabalho para guardar os ficheiros HTML, CSS e imagens.', 'Conhecimentos prévios de programação são opcionais.'],
  preparacao: 'Cria uma pasta chamada portfolio e abre-a no teu editor. Cria index.html, abre o ficheiro no navegador e confirma que uma alteração ao título aparece depois de atualizar. Nas ferramentas do navegador, experimenta o modo de simulação móvel.\n\nComeça pelos dois vídeos e usa as notas das aulas para saber o que praticar. Os vídeos são referências externas em inglês.',
  videos: ['Vê como o documento é estruturado. Recria um cabeçalho com h1, um main e um rodapé. Usa texto com significado em cada ligação e confirma que o título aparece no separador do navegador.', 'Acompanha o modelo de caixa e as regras de estilização. Experimenta alterar padding e border separadamente. Guarda o CSS num ficheiro externo antes de avançares para a grelha.'],
  modulos: [
    {
      titulo: 'HTML semântico e formulários',
      artigo: 'A estrutura de uma página comunica primeiro por elementos como header, nav, main e footer. Cada área pode ter um título que ajuda a compreender o conteúdo. Usa links para mudar de página e botões para executar uma ação.\n\nNum formulário, associa cada label ao campo correspondente, através de for e id. Inclui um texto de ajuda junto do campo e testa o resultado sem rato.',
      passos: ['Cria um h1 com o nome do portefólio e um h2 para a secção Projetos.', 'Acrescenta um formulário de contacto com nome e e-mail.', 'Percorre a página com Tab. Clicar na etiqueta do e-mail deve focar o campo.'],
      exercicio: ['Estruturar a página e o contacto', 'Monta a estrutura no ficheiro inicial e cria um formulário simples. Usa type="email" para o campo de contacto e associa a respetiva etiqueta.', 'O navegador deve rejeitar um e-mail inválido e todas as ações devem estar acessíveis com Tab.', 'Liga label for="email" a input id="email" e usa um button type="submit".'],
      perguntas: [
        ['Qual é o elemento que identifica o conteúdo principal?', 'main', 'footer', 'aside', 'O main delimita o conteúdo principal e facilita a navegação por regiões.'],
        ['Como ligas uma etiqueta a um campo?', 'O atributo for tem o mesmo valor que o id do campo', 'Ambos têm o mesmo placeholder', 'Ambos usam o atributo name', 'A ligação permite focar o campo e dá-lhe um nome acessível.'],
        ['Qual é o elemento adequado para ir para a página de contactos?', 'Uma ligação com href', 'Um botão sem ação', 'Um parágrafo com o texto Contactos', 'Uma ligação é a ação semântica de navegação.'],
      ],
    },
    {
      titulo: 'Grelhas que se adaptam ao ecrã',
      artigo: 'Começa com uma coluna e deixa o conteúdo definir a largura mínima aceitável de cada cartão. Com repeat(auto-fit, minmax(...)), a grelha cria mais colunas quando existe espaço. Usa gap para separar os cartões e limita a largura do conjunto com max-width.\n\nUma imagem flexível ocupa, no máximo, a largura do seu contentor. Se os textos longos forem um problema, resolve a quebra de linha no elemento que os contém.',
      passos: ['Dá a cada cartão um título e uma descrição de comprimentos diferentes.', 'Usa minmax(min(100%, 15rem), 1fr) para permitir uma coluna em ecrãs estreitos.', 'Verifica a grelha a 320, 768 e 1440 px.'],
      exercicio: ['Criar uma grelha de três projetos', 'Apresenta três cartões com Grid sem fixar a largura da página. Acrescenta uma imagem que respeite a largura do cartão.', 'A 320 px a página cabe sem deslocamento horizontal. Em ecrãs largos aparecem várias colunas.', 'Aplica display:grid à lista e max-width:100% às imagens.'],
      perguntas: [
        ['Qual propriedade cria espaço entre as colunas?', 'gap', 'line-height', 'outline-offset', 'O gap separa células e linhas da grelha sem margens em cada cartão.'],
        ['Para que serve max-width: 100% numa imagem?', 'Evitar que a imagem ultrapasse o contentor', 'Forçar todas as imagens a ter a mesma proporção', 'Impedir imagens pequenas de ser apresentadas', 'O limite acompanha a largura disponível sem aumentar necessariamente a imagem.'],
        ['Que elemento deve determinar quando adicionar uma coluna?', 'O espaço necessário para que o conteúdo continue legível', 'O nome da marca do dispositivo', 'O número exato de palavras do título', 'Os pontos de quebra seguem a necessidade do conteúdo.'],
      ],
    },
    {
      titulo: 'Acessibilidade e publicação',
      artigo: 'Publicar inclui testar como uma pessoa usa a página. Experimenta navegar só com o teclado, aumentar o tamanho do texto e abrir a página no telemóvel. Uma imagem informativa precisa de uma descrição útil. Uma imagem decorativa pode usar alt vazio.\n\nO estado de foco deve ser visível. Evita remover o contorno dos elementos interativos sem uma alternativa com bom contraste.',
      passos: ['Testa todas as ligações e verifica o foco após cada Tab.', 'Inspeciona imagens e atribui textos alternativos adequados.', 'Publica ou abre uma versão limpa numa segunda janela e repete os testes.'],
      exercicio: ['Auditar a tua página', 'Testa teclado, foco, zoom e largura estreita. Regista um problema, a alteração que fizeste e a forma como confirmaste a correção.', 'Entrega quatro verificações e pelo menos uma correção demonstrável.', 'Por exemplo, usa :focus-visible para adicionar um contorno e repete a navegação com Tab.'],
      perguntas: [
        ['Que texto alternativo é adequado para um ornamento sem informação?', 'Um alt vazio', 'O nome completo do ficheiro', 'A descrição da sua posição no ecrã', 'Um alt vazio evita que a ornamentação interrompa a leitura.'],
        ['Como verificas a ordem de foco?', 'Percorres os controlos com Tab', 'Clicas nos controlos por ordem', 'Aumentas apenas a largura da janela', 'Tab mostra a ordem oferecida a quem usa o teclado.'],
        ['Quando é adequado remover o contorno de foco?', 'Quando existe uma indicação de foco alternativa e visível', 'Sempre que a interface tenha fundo branco', 'Quando os botões têm bordos arredondados', 'O foco tem de continuar percetível em qualquer estilo visual.'],
      ],
    },
  ],
  projeto: ['Portefólio responsivo com três projetos', 'Cria uma página com uma introdução, três cartões de projeto e uma secção de contactos. Estrutura o HTML por regiões, permite navegar por teclado e testa a grelha a 320 e 1440 px. Usa texto alternativo quando uma fotografia acrescenta informação.'],
  rubrica: ['Estrutura semântica e formulário acessível (25%)', 'Grelha responsiva sem deslocamento horizontal (35%)', 'Legibilidade, foco e textos alternativos (25%)', 'Ligação de entrega e testes descritos (15%)'],
  ficheiros: [
    ['Ponto de partida HTML', 'portfolio-inicial.html', `<!doctype html>
<html lang="pt-PT">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Portefólio</title><link rel="stylesheet" href="portfolio.css"></head>
<body>
<header><h1>O meu portefólio</h1><a href="#projetos">Ver projetos</a></header>
<main><section id="projetos"><h2>Projetos</h2><ul class="projetos"><li><h3>Primeiro projeto</h3><p>Descreve o que construíste.</p></li></ul></section></main>
<footer><a href="mailto:ola@example.test">Contactar</a></footer>
</body>
</html>`],
    ['Exemplo de grelha responsiva', 'portfolio.css', `:root { font-family: system-ui, sans-serif; color: #17233c; background: #fff; }
body { max-width: 68rem; margin-inline: auto; padding: 1.25rem; }
.projetos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: 1rem; padding: 0; list-style: none; }
.projetos li { padding: 1rem; border: 1px solid #d5deeb; border-radius: .75rem; overflow-wrap: anywhere; }
img { max-width: 100%; height: auto; }
:focus-visible { outline: 3px solid #0063ee; outline-offset: 3px; }`],
  ],
};

const javascript = {
  descricao: 'Transforma uma página estática numa lista de tarefas interativa. Aprende a trabalhar com o DOM, a validar formulários e a guardar estado. Fecha o curso com uma aplicação testada e preparada para falhas.',
  objetivos: ['Criar funções pequenas e transformar listas sem alterar dados inesperadamente.', 'Ligar eventos de um formulário e atualizar o DOM com segurança.', 'Manter tarefas entre visitas com localStorage.', 'Tratar falhas e estados de carregamento em operações assíncronas.'],
  requisitos: ['Noções de HTML, como inputs, formulários e listas.', 'Um editor de texto e um navegador com consola de desenvolvimento.'],
  comunidade: true,
  preparacao: 'Cria index.html e tarefas.js na mesma pasta. Liga o script com o atributo defer. Abre a consola e confirma que o ficheiro é carregado. Escreve uma função que receba um texto e devolva esse texto sem espaços no início ou no fim.\n\nOs dois vídeos de referência estão em inglês. Usa as notas em português para orientar a prática.',
  videos: ['Experimenta let e const na consola. Escreve uma função de validação para o texto de uma tarefa e chama-a com três valores, incluindo uma cadeia vazia.', 'Acompanha arrays, condições e funções. Cria uma lista de objetos com texto e estado. Usa filter para obter as tarefas pendentes e compara com a lista de origem.'],
  modulos: [
    {
      titulo: 'Formulários e DOM',
      artigo: 'Trata a submissão no elemento form, de modo que Enter e o clique percorram a mesma validação. Depois de confirmar que o texto tem conteúdo, cria um elemento li. Usa textContent para adicionar texto introduzido pelo utilizador como texto literal.',
      passos: ['Liga um evento submit ao formulário.', 'Recusa espaços isolados e mostra um aviso junto do campo.', 'Cria e anexa um elemento de lista com o texto validado.'],
      exercicio: ['Adicionar tarefas pelo formulário', 'Mostra uma tarefa na lista quando o formulário é válido. Mantém o texto no campo se a submissão for recusada.', 'Um valor vazio não cria tarefas. Enter adiciona exatamente uma tarefa válida.', 'Usa preventDefault, trim, createElement e textContent.'],
      perguntas: [
        ['Qual o evento que funciona também ao carregar Enter num formulário?', 'submit no formulário', 'mouseover no botão', 'scroll na janela', 'O evento submit representa a submissão, independentemente do controlo utilizado.'],
        ['Como mostras uma entrada como texto literal?', 'Atribuindo o valor a textContent', 'Atribuindo o valor a innerHTML', 'Avaliando a entrada como JavaScript', 'textContent não interpreta caracteres de marcação como HTML.'],
        ['Qual é o resultado de "  ".trim()?', 'Uma cadeia vazia', 'Um espaço', 'O valor null', 'trim retira espaços iniciais e finais.'],
      ],
    },
    {
      titulo: 'Estado, filtros e persistência',
      artigo: 'Usa uma lista como fonte do estado. Cada tarefa tem um identificador, texto e estado concluído. Atualiza primeiro o array e depois volta a desenhar a lista. Para guardar dados simples, converte o array para JSON e valida o formato quando o voltares a ler.',
      passos: ['Gera um identificador para cada tarefa.', 'Agrupa operações de adicionar, alternar e remover.', 'Guarda e recupera a lista, mesmo depois de fechar a página.'],
      exercicio: ['Concluir e recuperar tarefas', 'Acrescenta ações de concluir e remover. Guarda a lista no armazenamento local. Testa também com dados inválidos no armazenamento.', 'O estado mantém-se após recarregar e a aplicação recupera de JSON inválido.', 'Usa JSON.stringify ao guardar, JSON.parse dentro de try/catch ao ler e verifica Array.isArray.'],
      perguntas: [
        ['Para que serve JSON.stringify?', 'Converter dados em texto JSON', 'Guardar ficheiros diretamente no disco', 'Eliminar tarefas concluídas', 'O armazenamento local recebe cadeias de texto.'],
        ['Que operação devolve só as tarefas pendentes?', 'filter com uma condição para o estado', 'push com o estado pendente', 'reverse sobre a lista original', 'filter mantém apenas os elementos que cumprem a condição.'],
        ['Porque deve cada tarefa ter um identificador próprio?', 'Para poder agir sobre a tarefa certa mesmo quando os textos coincidem', 'Para evitar que seja vista noutro navegador', 'Para dispensar validação do formulário', 'O texto não é necessariamente único.'],
      ],
    },
    {
      titulo: 'Validação, operações assíncronas e testes',
      artigo: 'Uma operação pode demorar ou falhar. Se carregares tarefas de uma API, mostra o estado de carregamento, verifica response.ok e trata a falha com uma mensagem ou ação de repetir. Os testes devem cobrir valores vazios, repetição e recuperação da interface.',
      passos: ['Define os estados vazio, a carregar, sucesso e erro.', 'Confirma que uma resposta HTTP 404 segue o caminho de erro.', 'Revê a interface com armazenamento local em branco e com dados inválidos.'],
      exercicio: ['Simular uma falha e recuperar', 'Cria uma função assíncrona que devolva duas tarefas ou uma falha de exemplo. Mostra o erro sem apagar as tarefas já visíveis.', 'Durante a tentativa existe indicação de carregamento. Quando falha, os dados anteriores continuam visíveis.', 'Envolve a operação em try/catch/finally e limpa o estado de carregamento no finally.'],
      perguntas: [
        ['O que deves verificar numa resposta fetch para detetar um 404?', 'response.ok', 'O número de elementos do array', 'O tamanho do URL', 'fetch pode resolver a promessa mesmo quando o estado HTTP representa erro.'],
        ['Onde limpas um indicador de carregamento em ambos os resultados?', 'No bloco finally', 'Só antes de começar a operação', 'No início do ficheiro, fora da função', 'finally executa depois de sucesso ou erro.'],
        ['Que resultado valida o teste de um valor vazio?', 'Nenhuma tarefa adicionada e aviso compreensível', 'Uma tarefa sem título', 'Desativação permanente da lista', 'O erro é corrigível e não altera indevidamente o estado.'],
      ],
    },
  ],
  projeto: ['Lista de tarefas que conserva o estado', 'Cria uma aplicação para adicionar, concluir e remover tarefas. Rejeita valores vazios e guarda as tarefas localmente. Mostra um estado vazio, trata um valor inválido no armazenamento e escreve quatro casos de teste. Uma opção extra é filtrar tarefas concluídas e pendentes.'],
  rubrica: ['Formulário e operações sobre tarefas (30%)', 'Persistência e recuperação de dados inválidos (30%)', 'Validação, teclado e estado vazio (25%)', 'Instruções e casos de teste na entrega (15%)'],
  ficheiros: [
    ['Estrutura inicial da interface', 'tarefas.html', `<!doctype html>
<html lang="pt-PT"><head><meta charset="utf-8"><title>Tarefas</title><script src="tarefas.js" defer></script></head>
<body><main><h1>Tarefas</h1><form id="formulario"><label for="texto">Nova tarefa</label><input id="texto" required><button>Adicionar</button></form><p id="estado" aria-live="polite"></p><ul id="lista"></ul></main></body></html>`],
    ['Exemplo de persistência e interação', 'tarefas.js', `const lista = document.querySelector('#lista');
const formulario = document.querySelector('#formulario');
const texto = document.querySelector('#texto');
const estado = document.querySelector('#estado');
let tarefas = [];
try {
  const dados = JSON.parse(localStorage.getItem('tarefas') || '[]');
  if (Array.isArray(dados)) tarefas = dados.filter(t => t && typeof t.id === 'string' && typeof t.texto === 'string' && typeof t.concluida === 'boolean');
} catch {}
function atualizar() {
  localStorage.setItem('tarefas', JSON.stringify(tarefas));
  lista.replaceChildren(...tarefas.map(tarefa => {
    const item = document.createElement('li');
    const concluir = document.createElement('button');
    concluir.textContent = tarefa.concluida ? 'Reabrir' : 'Concluir';
    concluir.addEventListener('click', () => { tarefa.concluida = !tarefa.concluida; atualizar(); });
    const remover = document.createElement('button');
    remover.textContent = 'Remover';
    remover.addEventListener('click', () => { tarefas = tarefas.filter(t => t.id !== tarefa.id); atualizar(); });
    item.append(document.createTextNode(tarefa.texto + ' '), concluir, remover);
    return item;
  }));
}
formulario.addEventListener('submit', evento => {
  evento.preventDefault();
  const valor = texto.value.trim();
  if (!valor) { estado.textContent = 'Escreve o texto da tarefa.'; return; }
  tarefas.push({ id: crypto.randomUUID(), texto: valor, concluida: false });
  texto.value = '';
  estado.textContent = 'Tarefa adicionada.';
  atualizar();
});
atualizar();`],
  ],
};

const python = {
  descricao: 'Começa pelas variáveis e pelos ciclos. Passa a funções, validação e ficheiros CSV. No projeto final, constrói um relatório de despesas que contabiliza linhas inválidas e produz totais fiáveis.',
  objetivos: ['Usar listas, dicionários e ciclos em pequenas tarefas de automação.', 'Separar a validação, o cálculo e a apresentação em funções.', 'Ler CSV com codificação UTF-8 e tratar dados incompletos.', 'Testar resultados e executar um programa a partir do terminal.'],
  requisitos: ['Python 3 instalado e a funcionar no terminal.', 'Um editor de texto. O projeto usa a biblioteca padrão do Python.'],
  preparacao: 'Confirma a instalação com python --version ou py --version no Windows. Guarda um ficheiro relatorio.py e executa-o pelo terminal na pasta correta. Na secção de recursos tens um CSV de exemplo e uma implementação que podes usar depois de tentar o exercício.\n\nOs vídeos de referência estão em inglês.',
  videos: ['Configura a execução no terminal. Declara uma variável com o preço de uma despesa e mostra o resultado de duas despesas somadas. Experimenta alterar o tipo do valor.', 'Cria uma lista e um dicionário. Usa for para passar pelos dados e if para contar só os valores que cumprem uma condição. Imprime o resultado final fora do ciclo.'],
  modulos: [
    {
      titulo: 'Funções, dicionários e validação',
      artigo: 'Uma função pequena recebe dados, faz uma operação e devolve um valor. Devolve o resultado do cálculo em vez de o imprimir internamente. Um dicionário associa a categoria ao total e permite procurar o valor anterior com get.',
      passos: ['Cria uma função acumular que receba registos já validados.', 'Usa a categoria como chave e soma o novo valor ao total.', 'Testa com a categoria livros repetida duas vezes.'],
      exercicio: ['Agrupar três despesas', 'Recebe três pares categoria e valor. Devolve um dicionário com a soma por categoria sem alterar a lista inicial.', 'Para livros 12 e 8, e material 5, o resultado é livros 20 e material 5.', 'Começa com totais = {} e usa totais.get(categoria, 0) antes da soma.'],
      perguntas: [
        ['O que devolve um dicionário vazio ao chamar get("livros", 0)?', '0', 'None em todos os casos', 'Uma lista vazia', 'O segundo argumento é usado quando a chave ainda não existe.'],
        ['Porquê devolver um total com return?', 'Para permitir reutilizar e testar o valor calculado', 'Para imprimir sempre a resposta', 'Para evitar que a função acabe', 'O valor devolvido pode ser comparado diretamente num teste.'],
        ['Que estrutura associa cada categoria ao seu total?', 'Dicionário', 'Cadeia de texto', 'Número inteiro', 'Um dicionário mantém pares de chave e valor.'],
      ],
    },
    {
      titulo: 'CSV e dados incompletos',
      artigo: 'Usa csv.DictReader para obter valores pelos cabeçalhos. Dentro de with, o ficheiro fecha automaticamente. Trata valores vazios, cabeçalhos incorretos, categorias ausentes e números inválidos. Para valores monetários, Decimal ajuda a manter a precisão.',
      passos: ['Abre o CSV em UTF-8 e confirma os cabeçalhos categoria e valor.', 'Converte o valor validado para Decimal antes de acumular.', 'Conta registos inválidos sem interromper os restantes.'],
      exercicio: ['Ler e validar um CSV', 'Usa o CSV do curso. Verifica cabeçalhos, linhas vazias e um valor escrito por extenso. Mostra o total de linhas recusadas.', 'Os totais das linhas válidas correspondem aos valores do exercício anterior.', 'Se a categoria estiver vazia ou Decimal falhar, incrementa inválidas e continua.'],
      perguntas: [
        ['Que objeto usa os cabeçalhos como chaves?', 'csv.DictReader', 'csv.writer', 'str.splitlines por si só', 'DictReader fornece um dicionário por registo.'],
        ['Que tipo é adequado para somar valores monetários decimais?', 'Decimal', 'str', 'bool', 'Decimal permite representar valores decimais de forma exata para este uso.'],
        ['Que comportamento é útil para uma linha inválida num lote?', 'Registar a falha e continuar as linhas válidas', 'Substituir o valor inválido pelo maior valor', 'Apagar automaticamente o ficheiro', 'A falha deve ficar visível sem inutilizar o restante lote.'],
      ],
    },
    {
      titulo: 'Executar, testar e explicar os resultados',
      artigo: 'Mantém a leitura separada do cálculo e da saída do terminal. Assim podes testar o cálculo sem abrir ficheiros. Define resultados esperados antes de correr o teste. Verifica um caso normal, um ficheiro vazio e uma linha inválida.',
      passos: ['Deixa a função calcular receber registos como entrada.', 'Testa os totais usando assert ou unittest.', 'Documenta como executar o programa e ler os resultados no terminal.'],
      exercicio: ['Testar o relatório', 'Cria três testes para duas despesas iguais, um ficheiro sem dados e uma linha inválida. Indica o resultado esperado de cada caso.', 'A soma, as contagens e os testes são reproduzíveis a partir dos ficheiros entregues.', 'Cria registos pequenos e usa asserções sobre o dicionário de totais e o contador de inválidas.'],
      perguntas: [
        ['Que teste valida melhor a combinação de duas linhas da mesma categoria?', 'Verificar que valores 12 e 8 produzem 20', 'Verificar que o ficheiro tem uma extensão', 'Verificar a cor da consola', 'O teste confirma diretamente a regra de acumulação.'],
        ['Porque separam a leitura do cálculo?', 'Para testar o cálculo com dados em memória', 'Para dispensar o ficheiro de entrada numa execução real', 'Para impedir dados decimais', 'O cálculo fica independente da origem dos dados.'],
        ['Que saída deve identificar linhas inválidas?', 'Uma contagem ou mensagem verificável', 'A mesma saída que num ficheiro totalmente válido', 'Um ficheiro apagado', 'Uma falha visível permite rever os dados originais.'],
      ],
    },
  ],
  projeto: ['Relatório de despesas por categoria', 'Recebe o caminho de um CSV com categoria e valor. Imprime o total por categoria e o número de linhas inválidas. Separa o cálculo da leitura e inclui três casos de teste. Entrega o script, o ficheiro de dados e a saída esperada.'],
  rubrica: ['Leitura e validação do CSV (30%)', 'Cálculo certo com valores decimais (30%)', 'Tratamento de erros e testes (25%)', 'Instruções de execução e dados de exemplo (15%)'],
  ficheiros: [
    ['Dados de teste para o exercício', 'despesas.csv', 'categoria,valor\nlivros,12.00\nlivros,8.00\nmaterial,5.00\ntransporte,invalido\n'],
    ['Exemplo executável de relatório', 'relatorio.py', `import csv
import sys
from decimal import Decimal, InvalidOperation

def calcular(registos):
    totais = {}
    invalidas = 0
    for registo in registos:
        try:
            categoria = (registo.get('categoria') or '').strip()
            valor = Decimal(registo.get('valor') or '')
            if not categoria or not valor.is_finite() or valor < 0:
                raise ValueError()
        except (InvalidOperation, ValueError):
            invalidas += 1
            continue
        totais[categoria] = totais.get(categoria, Decimal(0)) + valor
    return totais, invalidas

if __name__ == '__main__':
    caminho = sys.argv[1] if len(sys.argv) > 1 else 'despesas.csv'
    with open(caminho, encoding='utf-8-sig', newline='') as ficheiro:
        leitor = csv.DictReader(ficheiro)
        if not {'categoria', 'valor'}.issubset(leitor.fieldnames or []):
            raise SystemExit('O CSV precisa dos cabeçalhos categoria e valor.')
        totais, invalidas = calcular(leitor)
    for categoria, valor in sorted(totais.items()):
        print(f'{categoria}: {valor:.2f} EUR')
    print(f'Linhas inválidas: {invalidas}')`],
  ],
};

const git = {
  descricao: 'Pratica o fluxo de trabalho de uma equipa num repositório de exemplo. Aprende a separar alterações em commits, a comparar ramos, a resolver um conflito e a preparar um pedido de revisão que outra pessoa consiga testar.',
  objetivos: ['Perceber a diferença entre ficheiros de trabalho, área de preparação e commits.', 'Criar ramos e comparar alterações antes de as unir.', 'Resolver um conflito simples e verificar o resultado.', 'Escrever um pedido de revisão com contexto, testes e um plano de reversão.'],
  requisitos: ['Git instalado numa versão recente.', 'Um terminal e um editor de texto.', 'Uma conta no GitHub é opcional para a prática local e necessária se entregares um pedido de revisão alojado no GitHub.'],
  comunidade: true,
  preparacao: 'Cria uma pasta temporária e confirma git --version. Configura o nome e o e-mail apenas neste repositório se estiveres num computador partilhado. Experimenta git status antes e depois de criar o primeiro ficheiro.\n\nOs dois vídeos de referência estão em inglês.',
  videos: ['Cria um repositório de teste. Altera um ficheiro, observa git status e git diff, prepara-o com git add e confirma a diferença com git diff --staged.', 'Acompanha o trabalho com ramos. Cria um ramo para uma tarefa, faz uma alteração pequena e usa git log --oneline --graph --all para ver a relação entre os ramos.'],
  modulos: [
    {
      titulo: 'Alterações pequenas e histórico legível',
      artigo: 'A área de preparação contém o que vai entrar no próximo commit. git diff mostra alterações fora da área de preparação. git diff --staged mostra o que já preparaste. Antes de guardar um commit, revê se os ficheiros pertencem à mesma tarefa.',
      passos: ['Altera dois ficheiros por motivos diferentes.', 'Prepara e revê só um deles.', 'Guarda dois commits com mensagens curtas e claras.'],
      exercicio: ['Separar duas alterações', 'Cria um README e um ficheiro de dados. Prepara apenas o README e guarda o primeiro commit. Depois guarda o ficheiro de dados num segundo commit.', 'git log --oneline mostra dois commits. O primeiro inclui apenas o README.', 'Confirma o conteúdo de cada commit com git show --stat.'],
      perguntas: [
        ['Qual o comando que mostra as alterações já preparadas?', 'git diff --staged', 'git diff sem argumentos', 'git branch', 'A opção --staged compara o conteúdo preparado com o último commit.'],
        ['Para que serve git status antes de um commit?', 'Confirmar o estado de cada ficheiro', 'Publicar ficheiros no servidor', 'Alterar o autor do último commit', 'O comando distingue ficheiros modificados, preparados e ainda não marcados.'],
        ['Que mensagem ajuda a perceber uma alteração?', 'Adicionar testes ao cálculo de totais', 'Mudanças', 'Ficheiro novo e muitas correções', 'Uma mensagem específica comunica o objetivo do commit.'],
      ],
    },
    {
      titulo: 'Ramos, união e resolução de conflitos',
      artigo: 'Um ramo permite trabalhar sem alterar imediatamente o ramo principal. Um conflito surge quando as versões não podem ser combinadas automaticamente. Revê as duas intenções, edita o resultado, guarda o ficheiro e testa antes de concluir a união.',
      passos: ['Cria dois ramos a partir da mesma versão.', 'Altera a mesma linha nos dois e tenta juntar os ramos.', 'Resolve o conflito, confirma o ficheiro com git diff e conclui a união.'],
      exercicio: ['Resolver um conflito num README', 'Em dois ramos, escreve instruções diferentes na mesma linha do README. Junta os ramos e combina o conteúdo numa versão que faça sentido.', 'O ficheiro final contém instruções únicas e sem marcadores de conflito. git status indica um estado limpo.', 'Edita o bloco em conflito, remove os marcadores e prepara o resultado com git add antes de terminar.'],
      perguntas: [
        ['O que significa um conflito de união?', 'O Git precisa de ajuda para combinar alterações incompatíveis', 'O repositório inteiro ficou inutilizável', 'O nome do ramo é longo demais', 'O conflito diz respeito às alterações em causa e pode ser resolvido.'],
        ['Qual é o passo após corrigir um ficheiro em conflito?', 'Preparar o ficheiro resolvido e continuar a união', 'Eliminar todos os ramos', 'Publicar o ficheiro com os marcadores', 'git add confirma que aquela versão é a resolução escolhida.'],
        ['Como verificas que a união ficou correta?', 'Revês o conteúdo final e executas os testes', 'Confirmas apenas o nome do ramo', 'Ignoras o conteúdo e fechas o editor', 'A união pode terminar sem erros técnicos e ainda assim conter uma regressão.'],
      ],
    },
    {
      titulo: 'Revisão, colaboração e reversão',
      artigo: 'Um pedido de revisão deve indicar o motivo, as alterações e a forma de testar. Mantém cada pedido focado. Se precisares de anular uma alteração num ramo partilhado, git revert cria um novo commit que inverte a mudança e mantém o histórico.',
      passos: ['Escreve uma descrição com contexto, alterações e testes.', 'Experimenta git revert num repositório de treino.', 'Compara o resultado antes e depois de reverter.'],
      exercicio: ['Preparar um pedido de revisão', 'Escolhe uma alteração de treino. Inclui um resumo, o passo a passo para testar e o que poderia justificar uma reversão.', 'Outra pessoa consegue reproduzir o teste apenas com a descrição do pedido.', 'Inclui os comandos, o ficheiro que deve mudar e o resultado esperado.'],
      perguntas: [
        ['Que opção anula uma alteração sem reescrever o histórico partilhado?', 'git revert', 'Alterar manualmente os commits já publicados', 'Apagar o ramo remoto', 'git revert regista a reversão num novo commit.'],
        ['O que torna os testes de um pedido de revisão úteis?', 'Comandos ou passos e resultados esperados', 'Uma lista com nomes de todos os colegas', 'Uma frase a dizer que correu bem', 'Outra pessoa deve conseguir repetir a verificação.'],
        ['Porque convém manter um pedido de revisão pequeno?', 'Para tornar a intenção e as consequências mais fáceis de rever', 'Para impedir a utilização de ramos', 'Para evitar o histórico do Git', 'Uma alteração focada é mais simples de testar e compreender.'],
      ],
    },
  ],
  projeto: ['Simular uma revisão de código em equipa', 'Cria um ramo a partir do principal e regista duas alterações em commits separados. Distribui duas alterações concorrentes e resolve um conflito intencional. Entrega o pedido de revisão ou a sua descrição, o histórico final e uma explicação breve de como testaste e como reverterias a alteração.'],
  rubrica: ['Ramos e commits com propósito claro (25%)', 'Conflito resolvido e resultado verificado (30%)', 'Descrição e testes reproduzíveis (30%)', 'Explicação de reversão que conserva o histórico (15%)'],
  ficheiros: [
    ['Laboratório local com um conflito reproduzível', 'laboratorio-git.txt', 'Cria uma pasta nova. Executa os comandos pela ordem indicada.\n\ngit init -b main\ngit config user.name "Formando NEXO"\ngit config user.email aluno@example.test\n\nCria README.md com a linha Título inicial.\ngit add README.md\ngit commit -m "Criar README"\ngit switch -c tarefa\n\nSubstitui a linha por Instruções da tarefa.\ngit add README.md\ngit commit -m "Descrever a tarefa"\ngit switch main\n\nSubstitui a linha por Instruções principais.\ngit add README.md\ngit commit -m "Atualizar instruções principais"\ngit merge tarefa\n\nResolve o conflito no editor, confirma o resultado e termina a união.\ngit add README.md\ngit commit\ngit status\ngit log --oneline --graph --all\n'],
    ['Modelo para o pedido de revisão', 'pedido-de-revisao.txt', 'Resumo da alteração\nIndica o problema e a forma como foi resolvido.\n\nAlterações incluídas\nIndica os ficheiros principais e as decisões que uma pessoa deve rever.\n\nComo testar\nInclui três passos e o resultado esperado de cada um.\n\nReversão\nIdentifica o commit e explica como atuar se surgir uma regressão.\n\nResultado\nAnexa a ligação ao ramo ou o histórico de commits.\n'],
  ],
};

const sql = {
  descricao: 'Cria uma pequena base de dados de encomendas. Aprende a escolher chaves, juntar tabelas e construir relatórios com agregações. O projeto final valida totais e inclui clientes sem encomendas.',
  objetivos: ['Definir tabelas e chaves que preservam a integridade dos dados.', 'Consultar e filtrar linhas com SELECT e WHERE.', 'Usar LEFT JOIN, GROUP BY e HAVING em relatórios.', 'Validar resultados com dados controlados e interpretar um plano simples de execução.'],
  requisitos: ['Um ambiente SQL onde possas criar tabelas. Os ficheiros do curso funcionam com PostgreSQL.', 'Permissão para criar tabelas numa base de treino.', 'Não precisas de ter experiência prévia com programação.'],
  preparacao: 'Usa uma base de treino vazia. Confirma que SELECT 1 devolve uma linha antes de executares o esquema disponível nos recursos. Depois de criar as tabelas, verifica os registos de clientes e encomendas com SELECT.\n\nOs vídeos de referência estão em inglês e alguns exemplos podem usar uma variante diferente de SQL.',
  videos: ['Acompanha o uso de SELECT e WHERE. Escreve uma consulta que devolva apenas encomendas com valor superior a 10 e ordena pelo valor.', 'Identifica as tabelas e as colunas que se relacionam. Compara os resultados de INNER JOIN e LEFT JOIN para um cliente sem compras.'],
  modulos: [
    {
      titulo: 'Tabelas, chaves e integridade',
      artigo: 'A chave primária identifica uma linha. A chave estrangeira liga uma linha a outra tabela e impede referências a identificadores inexistentes. Usa NOT NULL para exigir valores obrigatórios e CHECK para validar regras simples, como impedir valores negativos.',
      passos: ['Cria a tabela clientes com uma chave primária.', 'Cria encomendas com uma referência a clientes.', 'Experimenta inserir uma compra com cliente inexistente e confirma que é rejeitada.'],
      exercicio: ['Modelar clientes e encomendas', 'Cria tabelas com identificadores, nome de cliente e valor de encomenda. Impede valores negativos e liga cada encomenda a um cliente existente.', 'São aceites encomendas ligadas a clientes válidos. Um identificador desconhecido ou valor negativo é recusado.', 'Usa PRIMARY KEY, REFERENCES clientes(id) e CHECK (valor >= 0).'],
      perguntas: [
        ['Qual restrição garante que uma encomenda referencia um cliente existente?', 'Uma chave estrangeira', 'ORDER BY', 'Uma comparação GROUP BY', 'A referência liga a encomenda a uma linha válida na tabela pai.'],
        ['Que garantia oferece uma chave primária?', 'Um identificador único para cada linha', 'A mesma ordem de resultados sem ORDER BY', 'Uma soma automática dos valores', 'A chave identifica cada linha de forma única.'],
        ['Como impedes um valor negativo na tabela?', 'Com CHECK (valor >= 0)', 'Com ORDER BY valor', 'Com GROUP BY valor', 'CHECK valida o conteúdo da linha no momento de inserir ou alterar.'],
      ],
    },
    {
      titulo: 'Relatórios com junções e agregações',
      artigo: 'LEFT JOIN inclui clientes sem encomendas e preenche as colunas da direita com NULL. Para contar apenas encomendas, usa COUNT(e.id). Para mostrar zero no total de um cliente sem encomendas, usa COALESCE(SUM(e.valor), 0). Usa HAVING para filtrar grupos depois de calcular o total.',
      passos: ['Junta clientes e encomendas pela chave cliente_id.', 'Agrupa cada cliente e calcula a contagem e o total.', 'Confirma que um cliente sem encomendas tem contagem e total zero.'],
      exercicio: ['Calcular o total por cliente', 'Usa os dados do curso e escreve um relatório com id, nome, número de encomendas e total. Ordena pelo total e desempata pelo id.', 'Ana com duas encomendas totaliza 35. Bruno, sem encomendas, aparece com total zero.', 'Usa LEFT JOIN, COUNT(e.id), COALESCE(SUM(e.valor), 0) e GROUP BY c.id, c.nome.'],
      perguntas: [
        ['Qual expressão conta só as encomendas em resultados de um LEFT JOIN?', 'COUNT(e.id)', 'COUNT(*) em todos os casos', 'SUM(c.id)', 'COUNT de uma coluna ignora os valores NULL do lado sem correspondência.'],
        ['Como apresentas zero quando SUM devolve NULL?', 'COALESCE(SUM(e.valor), 0)', 'ORDER BY SUM(e.valor)', 'COUNT(SUM(e.valor))', 'COALESCE devolve a primeira expressão não nula.'],
        ['Onde se filtra um total calculado por cliente?', 'Em HAVING', 'Em WHERE antes de agrupar', 'Em ORDER BY', 'HAVING filtra os grupos depois da agregação.'],
      ],
    },
    {
      titulo: 'Validar resultados e ler o plano',
      artigo: 'Testa com três casos: um cliente sem compras, um com várias e dois clientes com o mesmo nome. Agrupa pelo identificador para os distinguir. Usa EXPLAIN para conhecer o plano escolhido. Um índice pode ajudar em tabelas maiores, mas o planeador pode preferir ler uma tabela pequena inteira.',
      passos: ['Acrescenta um cliente com um nome já presente e um identificador diferente.', 'Calcula à mão o total de cada cliente e compara com a consulta.', 'Lê o plano de execução e identifica como as tabelas são percorridas.'],
      exercicio: ['Testar nomes iguais e empates', 'Adiciona um cliente com o mesmo nome de outro. Cria duas compras com valores iguais e compara o resultado com o esperado.', 'Os clientes com nomes iguais surgem em linhas diferentes. A ordenação de empates é repetível.', 'Usa identificadores no GROUP BY e uma coluna estável como segundo critério de ORDER BY.'],
      perguntas: [
        ['Porque é útil agrupar pelo identificador do cliente?', 'Para distinguir clientes com o mesmo nome', 'Para dispensar a junção das tabelas', 'Para impedir a utilização de SUM', 'O identificador representa a entidade, mesmo quando o nome se repete.'],
        ['Para que serve EXPLAIN?', 'Para observar o plano escolhido para a consulta', 'Para modificar o resultado guardado numa tabela', 'Para alterar todas as chaves primárias', 'EXPLAIN descreve a estratégia do planeador.'],
        ['Como tornas repetível a ordenação quando há empate no total?', 'Acrescentas um critério de desempate estável', 'Retiras ORDER BY', 'Agrupas apenas pelo nome', 'Um segundo critério define a ordem das linhas empatadas.'],
      ],
    },
  ],
  projeto: ['Construir um relatório de encomendas em SQL', 'Cria o esquema, insere dados e entrega três consultas: total e número de encomendas por cliente, as três maiores encomendas com desempate e clientes cujo total excede 30. Inclui um cliente sem compras, dois com o mesmo nome e os resultados esperados.'],
  rubrica: ['Esquema com chaves e validação (25%)', 'Consultas corretas e clientes sem compras incluídos (35%)', 'Testes com casos-limite e resultados justificáveis (25%)', 'Ficheiros SQL e ordem de execução claros (15%)'],
  ficheiros: [
    ['Esquema e dados de treino', 'encomendas.sql', `CREATE TABLE clientes (
  id integer PRIMARY KEY,
  nome text NOT NULL
);
CREATE TABLE encomendas (
  id integer PRIMARY KEY,
  cliente_id integer NOT NULL REFERENCES clientes(id),
  valor numeric(10,2) NOT NULL CHECK (valor >= 0)
);
INSERT INTO clientes VALUES (1, 'Ana'), (2, 'Bruno'), (3, 'Ana');
INSERT INTO encomendas VALUES (1, 1, 20.00), (2, 1, 15.00), (3, 3, 8.00);`],
    ['Consultas de referência', 'consultas.sql', `SELECT c.id, c.nome, COUNT(e.id) AS encomendas, COALESCE(SUM(e.valor), 0) AS total
FROM clientes AS c LEFT JOIN encomendas AS e ON e.cliente_id = c.id
GROUP BY c.id, c.nome ORDER BY total DESC, c.id;

SELECT id, cliente_id, valor FROM encomendas ORDER BY valor DESC, id LIMIT 3;

SELECT c.id, c.nome, SUM(e.valor) AS total FROM clientes AS c
JOIN encomendas AS e ON e.cliente_id = c.id
GROUP BY c.id, c.nome HAVING SUM(e.valor) > 30 ORDER BY total DESC, c.id;`],
  ],
};

module.exports = {
  'demo-course-html-css': html,
  'demo-course-javascript': javascript,
  'demo-course-python': python,
  'demo-course-git': git,
  'demo-course-sql': sql,
};
