const PDFDocument = require('pdfkit');

const azul = '#0063EE';
const tinta = '#172338';
const cinzento = '#43526B';

function textoCentral(doc, texto, y, { tamanho, largura = 660, altura, cor = tinta, negrito = false }) {
  const estilo = { width: largura, align: 'center', lineGap: 3 };
  const conteudo = String(texto).replace(/\s+/gu, ' ').trim();
  doc.font(negrito ? 'Helvetica-Bold' : 'Helvetica').fontSize(tamanho).fillColor(cor);
  while (altura && doc.heightOfString(conteudo, estilo) > altura && tamanho > 13) {
    doc.fontSize(--tamanho);
  }
  doc.text(conteudo, (doc.page.width - largura) / 2, y, estilo);
}

function gerarCertificadoPdf(certificado) {
  return new Promise((resolver, rejeitar) => {
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margin: 0,
      info: { Title: 'Certificado de conclusão | NEXO', Author: 'NEXO' },
    });
    const partes = [];
    doc.on('data', (parte) => partes.push(parte));
    doc.on('end', () => resolver(Buffer.concat(partes)));
    doc.on('error', rejeitar);

    const { width, height } = doc.page;
    const centro = width / 2;
    const data = new Intl.DateTimeFormat('pt-PT', {
      dateStyle: 'long',
      timeZone: 'Europe/Lisbon',
    }).format(new Date(certificado.emitidoEm));

    doc.lineWidth(1).roundedRect(29, 29, width - 58, height - 58, 12).stroke('#CBD8EC');
    doc.roundedRect(centro - 23, 29, 46, 3, 1.5).fill(azul);
    textoCentral(doc, 'NEXO', 64, { tamanho: 24, cor: azul, negrito: true });
    textoCentral(doc, 'Certificado de conclusão', 110, { tamanho: 35, negrito: true });
    textoCentral(doc, 'A NEXO certifica que', 178, { tamanho: 15, cor: cinzento });
    textoCentral(doc, certificado.nomeDestinatario, 212, {
      tamanho: 42, altura: 77, largura: 700, negrito: true,
    });
    textoCentral(doc, 'concluiu com aproveitamento o curso', 300, { tamanho: 15, cor: cinzento });
    textoCentral(doc, certificado.tituloCurso, 334, {
      tamanho: 28, altura: 103, largura: 690, negrito: true,
    });
    doc.moveTo(98, 458).lineTo(width - 98, 458).stroke('#D9E2EF');

    const largura = (width - 196) / 2;
    doc.font('Helvetica-Bold').fontSize(10).fillColor(cinzento);
    doc.text('DATA DE EMISSÃO', 98, 480, { width: largura });
    doc.text('CÓDIGO DA CREDENCIAL', 98 + largura, 480, { width: largura, align: 'right' });
    doc.font('Helvetica').fontSize(12).fillColor(tinta);
    doc.text(data, 98, 498, { width: largura });
    doc.text(certificado.idCredencial, 98 + largura, 498, { width: largura, align: 'right' });
    doc.end();
  });
}

exports.gerarCertificadoPdf = gerarCertificadoPdf;
