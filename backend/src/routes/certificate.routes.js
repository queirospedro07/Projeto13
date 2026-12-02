const { Router } = require('express');
const { autenticar } = require('../middleware/authentication.js');
const {
  obterCertificadoVerificarPorCertificadoId,
  descarregarCertificado,
  obterCertificadoMeus,
  enviarCertificadoGerarPorCursoId,
} = require('../controllers/certificate.controller.js');
const { assincronoTratador } = require('../middleware/asyncHandler.js');
const router = Router();

router.get(
  ['/verificar/:certificateId', '/verify/:certificateId'],
  autenticar,
  assincronoTratador(obterCertificadoVerificarPorCertificadoId),
);
router.get(
  '/pdf/:certificateId',
  autenticar,
  assincronoTratador(descarregarCertificado),
);
router.get(['/meus', '/my'], autenticar, assincronoTratador(obterCertificadoMeus));

router.post(
  ['/gerar/:idCurso', '/generate/:idCurso'],
  autenticar,
  assincronoTratador(enviarCertificadoGerarPorCursoId),
);
module.exports = router;
