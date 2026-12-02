import './ProfileCover.css';

export const PREDEFINICAO_CAPA = 'gradient-nexo';

export const BANNER_PRESETS = [
  {
    value: PREDEFINICAO_CAPA,
    label: 'Azul',
  },
  {
    value: 'gradient-indigo',
    label: 'Azul-escuro',
  },
  {
    value: 'gradient-emerald',
    label: 'Verde',
  },
  {
    value: 'gradient-sunset',
    label: 'Laranja',
  },
  {
    value: 'gradient-dusk',
    label: 'Roxo',
  },
  {
    value: 'gradient-aurora',
    label: 'Vermelho',
  },
  {
    value: '#555b63',
    label: 'Cinzento',
  },
  {
    value: 'gradient-midnight',
    label: 'Preto',
  },
];

export function PerfilCapa({
  value: valor = '',
  className: turmaNome = '',
  children: conteudoFilho,
}) {
  valor = typeof valor === 'string' ? valor : '';

  const preset = BANNER_PRESETS.some((p) => p.value === valor) ? valor : PREDEFINICAO_CAPA;
  const isColor =
    /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\([^;"'\\]+\)|linear-gradient\([^;"'\\]+\))$/i.test(valor);
  const isImagem = /^(https?:\/\/|data:image\/|\/)/i.test(valor);
  const seguroImagem = valor.replace(/["'()\\;\n\r]/g, '');
  const variables = isColor
    ? {
        '--banner-color': valor,
      }
    : isImagem
      ? {
          '--banner-image': `url("${seguroImagem}")`,
        }
      : undefined;

  return (
    <div
      className={`profile-banner-surface ${turmaNome}`}
      data-preset={preset}
      data-kind={isColor ? 'color' : isImagem ? 'image' : 'preset'}
      style={variables}
    >
      {conteudoFilho}
    </div>
  );
}
