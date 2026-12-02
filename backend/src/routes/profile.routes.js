const { Router } = require('express');
const {
  autenticar: autenticar,
  autenticacaoOpcional: opcionalAutenticacao,
} = require('../middleware/authentication.js');
const {
  obterPerfilUtilizadorPorIdentificador,
  atualizarPerfilPerfil,
  enviarPerfilPerfilClearCampo,
} = require('../controllers/profile.controller.js');
const { assincronoTratador } = require('../middleware/asyncHandler.js');
const router = Router();

router.get(
  '/user/:identifier',
  opcionalAutenticacao,
  assincronoTratador(obterPerfilUtilizadorPorIdentificador),
);

router.put('/perfil', autenticar, assincronoTratador(atualizarPerfilPerfil));

router.post(
  ['/perfil/limpar-campo', '/perfil/clear-field'],
  autenticar,
  assincronoTratador(enviarPerfilPerfilClearCampo),
);

module.exports = router;
