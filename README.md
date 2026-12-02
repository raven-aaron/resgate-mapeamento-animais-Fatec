# Resgate e Mapeamento de Animais

Projeto Integrador do 3º semestre de Desenvolvimento de Software Multiplataforma — FATEC Votorantim, 2026/2.

## Integrantes

- Bianca Diebe
- Gabriel Tiago Santos Leme
- Maria Eduarda Camargo da Silva
- Maurício Fernandes de Oliveira Almeida
- Raven Aaron Albuquerque Prestes Batista

## Acesso ao projeto

| Recurso | Link |
| --- | --- |
| Repositório | [GitHub](https://github.com/raven-aaron/resgate-mapeamento-animais-Fatec) |
| Front-end | [Aplicação](https://resgate-mapeamento-animais-fatec.vercel.app/) |
| Back-end | [API REST — ocorrências](https://resgate-mapeamento-animais-fatec.vercel.app/api/ocorrencias) |
| Documentação da API | [Swagger](https://resgate-mapeamento-animais-fatec.vercel.app/api-docs) |
| Área administrativa | [Login administrativo](https://resgate-mapeamento-animais-fatec.vercel.app/admin/login) |

## Sobre o projeto

O sistema centraliza registros de animais perdidos e encontrados em Votorantim. A população pode consultar o mapa, registrar ocorrências e entrar em contato com os responsáveis pelos anúncios. A administração analisa os cadastros e acompanha as estatísticas por período, espécie, tipo de ocorrência e região.

A consulta pública não exige login. O cadastro de animais, as conversas e a administração exigem autenticação. O mapa utiliza localização aproximada para preservar os endereços residenciais.

## Tecnologias

- Next.js 16, React 19, TypeScript, Bootstrap e CSS Modules.
- API REST com Route Handlers do Next.js.
- MySQL 8.4 e mysql2.
- Leaflet, OpenStreetMap, ViaCEP e Nominatim.
- Swagger/OpenAPI e Jest.
- Docker Compose e GitHub Actions.
- Hospedagem: Vercel (aplicação e API), Enzonic (MySQL) e Cloudinary (fotos).

## Estrutura

```text
frontend/
  src/app/          Páginas e rotas da API
  src/components/   Componentes da interface
  src/models/       Consultas e transações
  src/lib/          Autenticação, serviços e validações
  public/           Recursos estáticos e OpenAPI
  tests/            Testes
backend/
  database/         Migrações e scripts do MySQL
  docs/             Documentação técnica
compose.yaml
.env.example
```

A aplicação utiliza a separação de responsabilidades MVC: os modelos acessam os dados, os Route Handlers recebem as requisições e as páginas/componentes React formam a interface. O front-end e a API compartilham a mesma aplicação Next.js.

## Executar localmente

Pré-requisitos: Git, Node.js 24 e Docker Desktop com Docker Compose v2.

1. Clone o repositório:

```bash
git clone https://github.com/raven-aaron/resgate-mapeamento-animais-Fatec.git
cd resgate-mapeamento-animais-Fatec
```

2. Copie `.env.example` para `.env` na raiz. No PowerShell:

```powershell
Copy-Item .env.example .env
```

No Linux/macOS, use `cp .env.example .env`. Preencha `MYSQL_ROOT_PASSWORD` e `MYSQL_PASSWORD` com senhas locais diferentes. Não versione o arquivo `.env`.

3. Inicie o banco, aplique as migrações e suba a aplicação:

```bash
docker compose up -d --wait mysql
node backend/database/scripts/migrar.mjs
docker compose up -d --build web
```

| Serviço | Endereço local padrão |
| --- | --- |
| Front-end | http://localhost:3000 |
| API | http://localhost:3000/api/ocorrencias |
| Swagger | http://localhost:3000/api-docs |
| MySQL | localhost:3307 |

Para criar uma conta administrativa local:

```bash
docker compose exec web node scripts/criar-admin.mjs
```

O login administrativo fica em `/admin/login`.

Para acompanhar os logs ou encerrar a aplicação:

```bash
docker compose logs -f web
docker compose down
```

O comando `docker compose down` preserva os volumes do banco.

## API REST

| Método | Rota | Operação |
| --- | --- | --- |
| GET | `/api/ocorrencias` | Listar ocorrências públicas |
| GET | `/api/ocorrencias/{id}` | Consultar ocorrência |
| POST | `/api/ocorrencias` | Cadastrar ocorrência |
| PUT | `/api/ocorrencias/{id}` | Editar ocorrência |
| PATCH | `/api/ocorrencias/{id}` | Atualizar ou encerrar ocorrência |
| DELETE | `/api/ocorrencias/{id}` | Excluir ocorrência |

As operações protegidas utilizam tokens de sessão validados no servidor, cookies HttpOnly e controle de permissões. As sessões do cidadão e do administrador são independentes.

A consulta de CEP e a geocodificação utilizam serviços externos. As rotas, parâmetros e respostas estão documentados no [Swagger](https://resgate-mapeamento-animais-fatec.vercel.app/api-docs) e na [especificação OpenAPI](frontend/public/openapi.json).

## Testes

No diretório `frontend/`:

```bash
cd frontend
npm ci
npm run check:versions
npm run test:jest
npm run test:regras
npm run test:openapi
npm run test:origem
npm run test:fotos
npm run lint
npx next typegen
npx tsc --noEmit
npm run build
```

Os testes de integração com escrita devem utilizar o banco de testes, não o de produção.

## Documentação complementar

- [Arquitetura MVC](backend/docs/arquitetura/mvc.md)
- [Banco de dados](backend/database/README.md)
- [Rotas da API](backend/docs/arquitetura/api-http.md)
- [Ambiente de demonstração](backend/docs/operacao/dados-demonstracao.md)
- [Hospedagem](backend/docs/operacao/vercel-enzonic-cloudinary.md)
- [Roteiro de validação](backend/docs/apresentacao/validacao.md)
