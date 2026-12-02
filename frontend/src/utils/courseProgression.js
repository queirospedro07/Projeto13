export const modosProgressao = [
  { id: 'instant', titulo: 'Navegação livre', descricao: 'Os alunos escolhem por que módulo começar. Podes exigir uma ordem dentro de cada módulo.', aluno: 'Podes começar por qualquer módulo. Alguns módulos podem pedir-te que sigas as aulas por ordem.' },
  { id: 'modules', titulo: 'Módulos por ordem', descricao: 'Para abrir o módulo seguinte, os alunos concluem todas as aulas do anterior. Dentro de cada módulo, escolhes a regra das aulas.', aluno: 'Conclui todas as aulas de um módulo para abrir o seguinte. Consulta a ordem das aulas em cada módulo.' },
  { id: 'sequential', titulo: 'Curso passo a passo', descricao: 'Começa pela primeira aula. Cada aula concluída desbloqueia a seguinte, mesmo entre módulos.', aluno: 'Começa pela primeira aula. Cada aula concluída desbloqueia a seguinte, mesmo entre módulos.' },
];

export function progressaoDoCurso(id) {
  return modosProgressao.find((modo) => modo.id === id) || modosProgressao[0];
}
