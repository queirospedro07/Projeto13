CREATE TABLE confirmacoes_email (
  email text PRIMARY KEY,
  id uuid NOT NULL UNIQUE,
  codigo_resumo bytea NOT NULL CHECK (octet_length(codigo_resumo) = 32),
  enviado_em timestamptz NOT NULL,
  expira_em timestamptz NOT NULL CHECK (expira_em > enviado_em),
  tentativas smallint NOT NULL DEFAULT 0 CHECK (tentativas BETWEEN 0 AND 5)
);

CREATE INDEX confirmacoes_email_expiracao_idx ON confirmacoes_email (expira_em);
