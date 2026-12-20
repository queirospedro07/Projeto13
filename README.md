# NEXO

Plataforma de aprendizagem com cursos, comunidades privadas, avaliações e certificados em PDF. Para correr o projeto em Windows, abre `start.bat` na raiz com o Node.js 24 instalado.

O histórico Git desta edição é uma simulação de colaboração. Os nomes, as datas e a distribuição dos commits foram definidos para a demonstração.

## Estado do projeto

- **Aulas**. «Concluir e continuar» guarda o progresso e abre a próxima aula quando ela fica disponível. Nas aulas de leitura sem lista de passos, basta usar o botão de conclusão.
- **Projetos**. A entrega aceita um link para um documento Word, PDF, pasta partilhada, site ou repositório. O formador precisa de permissão para abrir a ligação.
- **Questionários**. A área «Questionários disponíveis» permite percorrer o formulário até «Submeter respostas», com rato, teclado ou toque.
- **Publicação**. A interface foi compilada e testada no navegador com uma base PostgreSQL temporária. Para publicar, configura os endereços reais da interface e da API e liga o Render à base de produção.

## Estrutura

- `frontend/` contém a interface React e a configuração da Vercel.
- `backend/` contém a API Express, o Socket.IO e as migrações PostgreSQL.
- `render.yaml` configura a API no Render.

O código do backend está organizado em `backend/src/` por responsabilidade: `config`, `controllers`, `database`, `middleware`, `models`, `realtime`, `routes`, `services`, `utils` e `validation`. Os identificadores dos ficheiros SQL de migração mantêm-se para preservar o histórico das bases de dados existentes.

O frontend separa as páginas e os componentes da interface em `frontend/src/`.

O [modelo PostgreSQL](docs/modelo-de-dados.md) explica a normalização, os tipos e a migração de bases existentes. O [dicionário de dados](docs/dicionario-postgresql.md) lista os campos e as restrições do esquema. Para verificar a instalação e a atualização em PostgreSQL temporário, corre `npm.cmd --prefix backend run test:database`.

## 1. Base de dados e API no Render

Criar uma base **PostgreSQL** e copiar a ligação interna fornecida pelo Render. A base deve estar na mesma região da API. A base de dados não é criada pelo `render.yaml`; escolhe o plano no painel do Render.

Criar um **Blueprint** a partir do repositório para utilizar `render.yaml`, ou um **Web Service** com estas definições:

| Campo             | Valor               |
| ----------------- | ------------------- |
| Runtime           | Node                |
| Root Directory    | `backend`           |
| Build Command     | `npm ci --omit=dev` |
| Start Command     | `npm start`         |
| Node              | `24`                |
| Health Check Path | `/api/estado`       |

O Blueprint define o serviço no plano gratuito. Podes mudar o plano antes de confirmar a criação. Não configura serviços pagos nem cria a base automaticamente.

Preencher as variáveis solicitadas:

| Variável                                                                       | Valor                                                                                                              |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`                                                                 | Ligação interna do PostgreSQL                                                                                      |
| `CLIENT_URL`                                                                   | `https://O-TEU-SITE.vercel.app`                                                                                    |
| `FRONTEND_URL`                                                                 | O mesmo endereço público da Vercel                                                                                 |
| `JWT_SECRET`                                                                   | Gerado automaticamente pelo Blueprint; num serviço manual, gerar um segredo aleatório com pelo menos 32 caracteres |

As restantes variáveis estão em `render.yaml` e `backend/.env.example`. Num serviço manual, configurar também essas variáveis. Não definir `PORT`: o Render fornece a porta. A API escuta em `0.0.0.0` e aplica as migrações no arranque. Usa uma base de produção sem contas de demonstração. A API verifica essa condição antes de aceitar pedidos.

Em produção, a API não arranca sem um `JWT_SECRET` aleatório com pelo menos 32 caracteres e uma origem HTTPS válida em `CLIENT_URL` ou `FRONTEND_URL`. As origens CORS são comparadas exatamente; para previews da Vercel, configurar no Render o endereço específico que se pretende autorizar.

`PGSSL=false` destina-se à ligação interna do Render. Se usares PostgreSQL externo, configurar TLS conforme o fornecedor. Guardar os segredos apenas no painel do Render.

## 2. Frontend na Vercel

Importar o mesmo repositório:

| Campo            | Valor           |
| ---------------- | --------------- |
| Framework        | Vite            |
| Root Directory   | `frontend`      |
| Install Command  | `npm ci`        |
| Build Command    | `npm run build` |
| Output Directory | `dist`          |
| Node             | `24.x`          |

Configurar as três variáveis antes do build:

```dotenv
VITE_API_URL=https://A-TUA-API.onrender.com/api
VITE_SOCKET_URL=https://A-TUA-API.onrender.com
VITE_SITE_URL=https://O-TEU-SITE.vercel.app
```

Substituir pelos endereços reais. Estas variáveis são públicas e devem conter apenas endereços. A API e o Socket.IO ligam-se diretamente ao Render. Se `VITE_SOCKET_URL` ficar em branco, o Socket.IO usa o domínio de `VITE_API_URL`. Mantém as variáveis de sistema da Vercel ativas para a compilação de produção validar os endereços.

Depois de obter o domínio final da Vercel, atualizar `VITE_SITE_URL` na Vercel e confirmar `CLIENT_URL` e `FRONTEND_URL` no Render. Voltar a publicar ambos os serviços após essas alterações. Se mudares uma variável VITE_, voltar a executar o deploy da Vercel. Para previews, autorizar apenas os endereços exatos pretendidos no backend; não abrir CORS a todos os domínios.

O `vercel.json` permite abrir e atualizar rotas como `/explorar`, `/perfil` e `/cursos/...` sem erro 404. [Configuração oficial de Vite](https://vercel.com/docs/frameworks/frontend/vite).

## 3. Confirmar

Abrir `https://A-TUA-API.onrender.com/api/estado`, criar uma conta, iniciar sessão e testar cursos e mensagens. Os dados devem persistir no PostgreSQL. O sistema de ficheiros do Render gratuito é efémero; não guardar nele cópias de segurança como única cópia dos dados.

Os pagamentos reais não estão implementados; a simulação está bloqueada em produção. As chamadas usam STUN, sem TURN, e dependem da rede e do navegador.

## Arranque local no Windows

Com o Node.js 24 instalado, abre `start.bat` na raiz. O script instala as dependências na primeira execução, prepara um PostgreSQL local, aplica as migrações e só abre o navegador quando a API estiver pronta. O endereço escolhido aparece na janela do NEXO.

Para começar a procura noutra porta, usa, por exemplo, `start.bat --port 5180` no terminal.

A interface começa pela porta 5174 e procura a próxima porta livre quando necessário. As contas e os dados locais ficam em `backend/data` e persistem entre arranques. Para terminar, prime Ctrl+C na janela do NEXO.

Para consultar a base local numa interface gráfica, segue o [guia de ligação ao pgAdmin](docs/pgadmin.md).

Executa `start.bat --seed` para preparar cinco cursos de demonstração e duas contas de formador na base local. Cada curso tem seis módulos, 16 aulas e seis ficheiros para descarregar. O programa inclui exercícios guiados, questionários, um projeto final com critérios de avaliação e vídeos de referência em inglês. JavaScript e Git incluem uma comunidade privada. Podes correr o comando com o NEXO aberto e repeti-lo sem duplicar os cursos. Para entrar no estúdio, usa `sofia.almeida` ou `miguel.ferreira` com a palavra-passe inicial `nexoDemo2026!`.

No programa do curso, escolhe navegação livre, módulos por ordem ou curso passo a passo. Nos dois primeiros modos podes também decidir a ordem das aulas dentro de cada módulo.

As novas palavras-passe precisam de pelo menos 13 caracteres, incluindo uma maiúscula, uma minúscula, um número e um símbolo.

Se já tiveres um PostgreSQL dedicado ao desenvolvimento, podes usá-lo através de `backend/.env`. A API aplica as migrações no arranque.

```dotenv
NODE_ENV=development
DATABASE_URL=postgresql://UTILIZADOR:PALAVRA_PASSE@127.0.0.1:5432/nexo
CLIENT_URL=http://localhost:5173
JWT_SECRET=SUBSTITUI_POR_UM_SEGREDO_LOCAL
```

