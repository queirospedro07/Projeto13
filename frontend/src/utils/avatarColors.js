export const CORES_AVATAR = [
  { nome: 'azul', cor: '#0063ee', url: '/avatars/iniciais/azul.svg' },
  { nome: 'verde', cor: '#287044', url: '/avatars/iniciais/verde.svg' },
  { nome: 'vermelho', cor: '#b52832', url: '/avatars/iniciais/rosa.svg' },
  { nome: 'laranja', cor: '#a6461b', url: '/avatars/iniciais/laranja.svg' },
  { nome: 'roxo', cor: '#65428a', url: '/avatars/iniciais/violeta.svg' },
  { nome: 'azul-escuro', cor: '#263d60', url: '/avatars/iniciais/indigo.svg' },
  { nome: 'cinzento', cor: '#555b63', url: '/avatars/iniciais/cinzento.svg' },
  { nome: 'preto', cor: '#222222', url: '/avatars/iniciais/turquesa.svg' },
];

export const obterCorAvatar = (url) => CORES_AVATAR.find((item) => item.url === url);
