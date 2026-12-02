const faixas = [
  ['#f0f6ff', 1.32],
  ['#dae8fc', 1.20],
  ['#aac9f5', 1.08],
  ['#739fe4', 0.97],
  ['#447ac8', 0.86],
  ['#255496', 0.75],
  ['#152f55', 0.64],
  ['#08152b', 0.54],
];
const quadros = new WeakMap();

export function desenharGradiente(canvas, palco, progresso) {
  const largura = palco.clientWidth;
  const altura = palco.clientHeight;
  const larguraTela = canvas.clientWidth;
  const alturaTela = canvas.clientHeight;
  if (!largura || !altura || !larguraTela || !alturaTela) return;

  const resolucao = Math.min(window.devicePixelRatio || 1, 1.25);
  const larguraPixels = Math.round(larguraTela * resolucao);
  const alturaPixels = Math.round(alturaTela * resolucao);
  const aRecolher = progresso > 0.65;
  const fase = aRecolher ? Math.max(0, (0.96 - progresso) / 0.31) : Math.min(1, progresso / 0.37);
  const expansao = fase * fase * (3 - 2 * fase);
  const quadro = `${larguraPixels}:${alturaPixels}:${expansao.toFixed(4)}:${aRecolher}`;
  if (quadros.get(canvas) === quadro) return;
  const contexto = canvas.getContext('2d');
  if (!contexto) return;

  if (canvas.width !== larguraPixels) canvas.width = larguraPixels;
  if (canvas.height !== alturaPixels) canvas.height = alturaPixels;
  contexto.setTransform(larguraPixels / larguraTela, 0, 0, alturaPixels / alturaTela, 0, 0);
  contexto.clearRect(0, 0, larguraTela, alturaTela);

  const margem = (alturaTela - altura) / 2;
  if (aRecolher) {
    contexto.translate(0, alturaTela);
    contexto.scale(1, -1);
  }

  const base = altura * ((aRecolher ? -0.56 : 0.046) + 1.62 * expansao ** 2);
  const pico = altura * (0.36 + 2.45 * expansao);
  const larguraCurva = largura * ((aRecolher ? 0.43 : 0.24) + 0.54 * expansao);
  const centro = larguraTela / 2;

  for (const [cor, escala] of faixas) {
    contexto.beginPath();
    for (let ponto = 0; ponto <= 64; ponto += 1) {
      const x = larguraTela * ponto / 64;
      const distancia = (x - centro) / larguraCurva;
      const y = margem + altura - base - pico * escala * Math.exp(-0.5 * distancia ** 2);
      if (ponto === 0) contexto.moveTo(x, y);
      else contexto.lineTo(x, y);
    }
    contexto.lineTo(larguraTela, alturaTela);
    contexto.lineTo(0, alturaTela);
    contexto.closePath();
    contexto.fillStyle = cor;
    contexto.fill();
  }

  quadros.set(canvas, quadro);
  if (!canvas.hasAttribute('data-rendered')) canvas.dataset.rendered = '';
}
