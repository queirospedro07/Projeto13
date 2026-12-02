const Certificado = require('../models/certificate.js');
const { emitirCertificado } = require('../services/progress.js');
const { gerarCertificadoPdf } = require('../services/certificatePdf.js');

const consultarCertificado = (enviarPdf) => async (pedido, resposta) => {
  try {
    const certificado = await Certificado.procurarCertificadoDoTitular([
      pedido.params.certificateId,
      pedido.user.id,
    ]);
    if (!certificado) {
      return resposta.status(404).json({
        error: 'Certificado não encontrado ou identificador inválido',
      });
    }

    resposta.set('Cache-Control', 'private, no-store');
    if (enviarPdf) {
      const ficheiro = await gerarCertificadoPdf(certificado);
      return resposta.attachment('certificado-nexo.pdf').send(ficheiro);
    }

    return resposta.json(certificado);
  } catch {
    return resposta.status(500).json({
      error: 'Falha ao verificar credencial de certificado',
    });
  }
};

const obterCertificadoMeus = async (pedido, resposta) => {
  try {
    const utilizadorId = pedido.user.id;
    const certificados = await Certificado.listarCertificadosPorUtilizadorId([utilizadorId]);

    return resposta.json(
      certificados.map((c) => ({
        ...c,
        course: {
          title: c.course_title,
          urlMiniatura: c.urlMiniatura,
        },
      })),
    );
  } catch {
    return resposta.status(500).json({
      error: 'Falha ao carregar certificados',
    });
  }
};

const enviarCertificadoGerarPorCursoId = async (pedido, resposta) => {
  try {
    return resposta.json({
      message: 'Certificado disponível.',
      certificate: await emitirCertificado(pedido.user.id, pedido.params.idCurso),
    });
  } catch (erro) {
    return resposta.status(erro.status || 500).json({
      error: erro.status ? erro.message : 'Não foi possível emitir o certificado.',
    });
  }
};

exports.obterCertificadoVerificarPorCertificadoId = consultarCertificado(false);
exports.descarregarCertificado = consultarCertificado(true);
exports.obterCertificadoMeus = obterCertificadoMeus;
exports.enviarCertificadoGerarPorCursoId = enviarCertificadoGerarPorCursoId;
