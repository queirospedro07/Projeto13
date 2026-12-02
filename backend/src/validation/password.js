function erroPalavraPasse(valor) {
  if (typeof valor !== 'string' || [...valor].length < 13) return 'Usa pelo menos 13 caracteres.';
  if (Buffer.byteLength(valor, 'utf8') > 72) return 'Usa no máximo 72 bytes.';
  if (/\p{Cc}/u.test(valor)) return 'Remove os caracteres de controlo.';
  if (!/\p{Lu}/u.test(valor)) return 'Inclui uma letra maiúscula.';
  if (!/\p{Ll}/u.test(valor)) return 'Inclui uma letra minúscula.';
  if (!/\p{Nd}/u.test(valor)) return 'Inclui um número.';
  if (!/[\p{P}\p{S}]/u.test(valor)) return 'Inclui um símbolo, como !, # ou ?.';
  return '';
}

exports.erroPalavraPasse = erroPalavraPasse;
