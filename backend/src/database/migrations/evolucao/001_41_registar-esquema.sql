DO $consolidar_evolucao$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM (VALUES
      ('001_02_contas-e-perfis.sql', '9ad25be5f5ffcd3a455f59067a76ac807ff17823ae450c849fc7e968d5472bde', '93e7fa5def87c70f1ced52214beff51f35c599c0fa14c29998e5cb0b03b6e4c6'),
      ('001_04_ligacoes-de-perfil.sql', '3b9b8d54b47f87c2374195334787c703238893bb8669f54e0a05648ab8421023', '728153fabc7ee7df6c2927f3fad24eaeabc204a4483b47a5d4c745ee2c2de901'),
      ('001_08_cursos-e-inscricoes.sql', '514cdbd8cdb2fc542453a02afd4c2f762209dbdffa546febba13dd5a8e9cb801', 'a0715fbf90286936d8495580217020f8bd4936d24f1d492cb8a13ccb2736ca4a'),
      ('001_10_notificacoes.sql', 'da81fdab688bbc642b141597e714aea19bdccf812fa928b8b996fa1989d9b5e8', '9783df847a8d9bc9a4326905c245f3cd61d3a8e8effa30f60e627fad78586484'),
      ('001_11_avaliacoes-de-curso.sql', '7ca1067e743d756ca5a564c3617be60bfa78d173685b4152ac71131fed014d8d', '4b1e97caec07abfdf21a3b2da52f08d1a21d86817204fb56b5e9af708cf4e107'),
      ('001_13_colaboradores.sql', '7d6f85caefb9b6b6a4ca73afd538050c125ac0b8a7299ab2a6d45759efa94199', 'bf7f35afd0abff58d5a4b150b6970e147b2190bf82a64ad5b33a88b852beffd3'),
      ('001_15_candidaturas.sql', '71f26a765023264ddcd67dd0c5b966129456514217446d787a3f4746ede36e00', '9ca31e24e434187da2ec274e85ef8ff5c027e6ec82ef32ceacea84c3ebe2712c'),
      ('001_16_questionarios-projetos-e-notas.sql', '4020bf65326fca2963bc007c497694594b108f23b08ffb98ced893129fec8414', '19ddcb88af1a54b71f7a6d5cffd72f88426f35ff8b2445fafcd8687856b0c6d6'),
      ('001_19_certificados.sql', '185c6112b2fd9b792ee30a57d925839f34df8614a3478df12a1db5ef92b7581f', '164beab6b4b56a83e6b6851c289cfedf53b2b29bd9eea25d8810a334a9a6ca01'),
      ('001_21_espacos-canais-e-mensagens.sql', '911fcd7fc59de57be6892f680d8ef8a0eab061f2fe67019ceab744b2cbe1058c', 'a12c42e57a8037466cbea84e89be824a3604d9c492de8136f33753065b69101f'),
      ('001_25_perfis-sociais-e-mensagens-diretas.sql', '90a0d88455ec172f8c31cb312509a4e8dd609210f69256e6255a01f8aee501ac', 'c0f2b89318f3b78477b53055dafff9439e6f979f65a4c7ca685879ce02e81ec4'),
      ('001_28_pagamentos-simulados.sql', '5c35ef0e97e766175a220a3ad13a6315ab6f7f96cc1950c50d4519634bffc27a', '7bfe53030dc9bcb8554185ca1b79e483be78c9950122eebb71f068a6222d3a36'),
      ('001_41_integridade-do-percurso.sql', '801278c40e11c3bd9c8179c624c3ecfa1da89fb13342d4a1a1c5e2d997f645b7', '64908393091fc009d4565c01517f761685dd064b9e0f7d56c97c83ec624ae70f')
    ) AS esperada(nome, lf, crlf)
    WHERE NOT EXISTS (
      SELECT 1 FROM nexo_migrations aplicada
      WHERE aplicada.name = esperada.nome
        AND aplicada.checksum IN (esperada.lf, esperada.crlf)
    )
  ) THEN
    RAISE EXCEPTION 'A base de evolução tem migrações em falta ou divergentes.';
  END IF;

  INSERT INTO nexo_migrations (name, checksum)
  VALUES
    ('001_initial.sql', 'e1676d40a04e67dc181bc7563037e994e01cff400838c1e285cbb17c8f60deb4'),
    ('002_concurrency.sql', 'f2437e89a02b1c2445e017bad0ed627decd2a6d5bece6fdb13c43e51f3961b21'),
    ('003_initial_avatars.sql', 'bf153647da912991bd72eb32cad235ce22369ddf5a1dbbf776bf8736772d3750'),
    ('004_admin_teaching.sql', '401f904a3ec969e5ae3986ebd0e80a3cc3b8c297916e94bffb18679e83acc068'),
    ('005_consultas_portugues.sql', '1af1453d5459e77943c91d5d42d540f2b1d39141851a7c1d777dde789008fe98'),
    ('006_atualizar_consultas_portugues.sql', '8b7e2ea2c72338bcc83e0ba117f49b2ece6ed8cca5e9dcc262647318e0d3738b'),
    ('007_preco_referencia.sql', '1fd4154b5a237ced38229387ec567a556fffdbe5012dbcca976aa2d5a45a8729'),
    ('008_progressao_cursos.sql', 'b6b8d2e0fd680325ce45578f98c129e017db27ea35e237c3eb48e03916a06816'),
    ('009_tipos_e_integridade.sql', '09fa9c77c6de4ab6f78c1cc61234d67c79672a0ae9d35d811bb5adeb9f0903ff'),
    ('010_relacoes_normalizadas.sql', 'cbbccdb7d1efb5b2335dfe3b5bb19b5ecfcea8acddc2a4d69839e62e289ddc74'),
    ('011_questionarios_normalizados.sql', '81b6b149b584aa8a178b9b85abea51ba2bde48b1ae9b809b24f5fd4d95b29986'),
    ('012_respostas_normalizadas.sql', '65fc89312d7f6e6a441880bc9894bc40af9bc76bfd8b009ab47cead0687d46b7'),
    ('013_catalogo_e_progresso_normalizados.sql', '64a5de149e09e0c22b820c2d3e96c54ca6d47ad791ba6bed5039d08fb4f3a9b3'),
    ('014_ficheiros_e_opcoes_de_resposta.sql', 'fb6d67a13b332971814c478121f9b547739236b0121921f9a3d96f87c76c7206'),
    ('015_integridade_do_percurso.sql', '801278c40e11c3bd9c8179c624c3ecfa1da89fb13342d4a1a1c5e2d997f645b7'),
    ('016_remover_metricas_de_estudo.sql', '353a0b2b2a155090701acfb1cf448e106e6d2b6091f9095b8017575ee7950e6c'),
    ('017_remover_campos_sem_efeito.sql', 'ad07eb07aa011bbc0fa964c29458858eb191f5e2bf585b44234d3c48ab220823'),
    ('018_confirmacao_email.sql', '22f2a23fbc6f3178798937c04d0d505bd4975cd97299ec8388ecdec41d98ddd6'),
    ('019_remover_confirmacao_email.sql', '8b33fe57df7ee955a08f090497137276a99d2ab781ace887b953337382c80e1d')
  ON CONFLICT (name) DO NOTHING;
END;
$consolidar_evolucao$;
