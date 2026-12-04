# Gestão de Frota - Backend (Aivacol)

API do módulo de Gestão de Frota.

Stack: Node.js 20, NestJS 10, TypeORM, SQL Server, JWT, Redis e Jest.
Bônus implementados: brands e users, RabbitMQ, auditoria em MongoDB e Docker (Dockerfile multistage e Compose completo).

O enunciado do teste está em [`docs/avaliacao-backend.pdf`](docs/avaliacao-backend.pdf).

## Credenciais de acesso (teste)

Criadas pelo seed. Por se tratar de um teste técnico, ficam expostas de propósito.

| Campo | Valor |
|---|---|
| Usuário | `aivacol` |
| Senha | `jV8a8r@DFXNT7#_Apcz` |

No banco a senha é armazenada com hash bcrypt. O valor em texto é lido da variável `SEED_USER_PASSWORD`.

## Como executar

### Opção 1: tudo em containers

Pré-requisito: Docker.

```bash
cp .env.example .env
npm run docker:up
```

O comando sobe aplicação, SQL Server, Redis, RabbitMQ e MongoDB. Ao iniciar, o container da aplicação cria o banco, roda as migrations e o seed (`npm run db:setup`).

- API: http://localhost:3000
- Swagger: http://localhost:3000/docs
- Console do RabbitMQ: http://localhost:15672 (`guest` / `guest`)

Para derrubar: `npm run docker:down`.

### Opção 2: aplicação local e dependências em containers

Pré-requisitos: Node.js 18+ e Docker.

```bash
cp .env.example .env
npm install
npm run infra:up
npm run build
npm run db:setup
npm run start:dev
```

## Scripts

| Script | O que faz |
|---|---|
| `npm run start:dev` | Sobe a API com reload |
| `npm run build` | Compila para `dist/` |
| `npm run db:create` | Cria o banco se ele não existir |
| `npm run migration:run` | Aplica as migrations |
| `npm run migration:revert` | Desfaz a última migration |
| `npm run migration:generate -- src/database/migrations/Nome` | Gera uma migration a partir das entities |
| `npm run seed` | Cria o usuário `aivacol` e importa o `seed_vehicles.json` |
| `npm run db:setup` | `db:create` + `migration:run` + `seed` |
| `npm run infra:up` / `infra:down` | Sobe e derruba só as dependências |
| `npm run docker:up` / `docker:down` | Sobe e derruba o stack completo |
| `npm test` | Testes unitários |
| `npm run test:cov` | Testes unitários com cobertura e limites mínimos |
| `npm run test:e2e` | Testes de integração (exigem as dependências no ar) |

`db:create`, `migration:run` e `seed` executam o código compilado (`dist/`), então rodam sem ferramentas de desenvolvimento. Num pipeline de publicação basta executar `npm run build` e depois `npm run db:setup`. Os três comandos são idempotentes.

## Variáveis de ambiente

Todas estão em [`.env.example`](.env.example) e são validadas na inicialização (Joi).

| Variável | Descrição |
|---|---|
| `PORT` | Porta da API |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | SQL Server |
| `JWT_SECRET` | Chave de assinatura do token |
| `JWT_EXPIRES_IN_SECONDS` | Validade do token, em segundos (padrão 3600) |
| `REDIS_HOST`, `REDIS_PORT` | Redis |
| `CACHE_VEHICLES_TTL` | Expiração do cache de veículos, em segundos |
| `RABBITMQ_URL` | RabbitMQ |
| `MONGO_URI`, `MONGO_DB_NAME` | MongoDB da auditoria |
| `SEED_USER_PASSWORD` | Senha do usuário `aivacol` criada pelo seed |

## Arquitetura

Cada ação é um UseCase. Escritas (POST, PUT, DELETE) são **Commands**. Leituras (GET) são **Queries**. O controller só valida o DTO, monta o Command ou a Query e chama `useCase.execute(...)`. Não há regra de negócio nem acesso a repositório nos controllers.

```
src/
  config/                 variáveis de ambiente validadas
  database/               data source, migrations e seeds
  shared/                 contrato de UseCase, erros de domínio, filtro de exceções, cache, mensageria
  modules/
    <modulo>/
      application/
        commands/         entradas de escrita
        queries/          entradas de leitura
        use-cases/        um por ação
      domain/             modelos e portas (repositórios)
      infra/              TypeORM, Redis, RabbitMQ, MongoDB
      presentation/       controller e DTOs
```

Módulos: `auth`, `users`, `brands`, `models`, `vehicles` e `audit`.

Decisões:

- **Portas e adaptadores.** Os UseCases dependem de classes abstratas (`VehicleRepository`, `AccessTokenIssuer`, `AuditEventPublisher`). Os testes unitários trocam as implementações por mocks.
- **Erros.** Os UseCases lançam erros de domínio. O filtro global converte: não encontrado em 404, duplicidade ou dependência existente em 409, regra violada em 422 e credenciais inválidas em 401. Falhas inesperadas retornam 500 sem detalhes.
- **Migrations.** O schema é controlado só por migrations (`synchronize` desligado).
- **`created_by`.** É uma chave estrangeira para `users.id` e guarda o usuário autenticado que criou o registro. As respostas trazem o objeto `createdBy: { id, nickname }`. O usuário `aivacol` é criado pelo seed sem criador (`created_by` nulo), e os demais dados do seed são atribuídos a ele.
- **Rota pública.** Todas as rotas exigem JWT, exceto `POST /auth/login` e `GET /health`. O `/health` não expõe dados e serve aos healthchecks do Docker.

Os fluxos principais (ciclo de vida da requisição, cache e auditoria) estão detalhados com diagramas em [`docs/arquitetura.md`](docs/arquitetura.md).

## Modelo de dados

`brands` 1 — N `models` 1 — N `vehicles`

Todas as tabelas têm `created_at`, `updated_at` e `created_by` (referência a `users.id`). Só o primeiro usuário, criado pelo seed, tem `created_by` nulo.

- `brands`: `id`, `name` (único).
- `models`: `id`, `name`, `brand_id` (obrigatório). O nome é único dentro da marca.
- `vehicles`: `id`, `license_plate`, `chassis`, `renavam`, `year`, `model_id`. Placa, chassi e renavam são únicos.
- `users`: `id`, `nickname`, `name`, `email`, `password_hash`.

O enunciado não lista `brand_id` em `models` e não lista a senha em `users`. Os dois campos foram acrescentados porque brands e users fazem parte do escopo bônus.

Exemplo: o model `Tracker` pertence à brand `Chevrolet`.

## Regras de negócio

- **Placa**: formato antigo (`ABC1234`) ou Mercosul (`ABC1D23`). Aceita minúsculas e hífen, e é gravada normalizada.
- **Chassi**: 17 caracteres, sem `I`, `O` e `Q`.
- **Renavam**: 11 dígitos com dígito verificador válido. Valores de 9 ou 10 dígitos são completados com zeros à esquerda.
- **Ano**: entre 1950 e o ano seguinte ao atual.
- **Model**: precisa existir ao cadastrar um veículo. A brand precisa existir ao cadastrar um model.
- **Remoção**: uma brand com models e um model com veículos não podem ser removidos (409).

## Endpoints

Autenticação: `Authorization: Bearer <token>`.

A API usa versionamento na URL. As rotas de negócio ficam sob `/v1` (por exemplo, `/v1/vehicles`) e as chamadas sem prefixo retornam 404. Uma futura versão incompatível entra como `/v2` sem quebrar os clientes atuais. O `/health` e a documentação em `/docs` não têm versão. As rotas abaixo estão listadas sem o prefixo.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/login` | Retorna `{ accessToken, tokenType: "Bearer", expiresIn }`, com `expiresIn` em segundos |
| GET | `/auth/me` | Usuário autenticado |
| POST, GET | `/brands` | Cria, lista (`page`, `limit`, `name`) |
| GET, PUT, DELETE | `/brands/:id` | Consulta, atualiza, remove |
| POST, GET | `/models` | Cria, lista (`page`, `limit`, `name`, `brandId`) |
| GET, PUT, DELETE | `/models/:id` | Consulta, atualiza, remove |
| POST, GET | `/vehicles` | Registra, lista (`page`, `limit`, `licensePlate`, `modelId`, `brandId`, `year`) |
| GET, PUT, DELETE | `/vehicles/:id` | Consulta, atualiza, remove |
| GET | `/health` | Verificação de saúde (público) |

As listagens retornam `{ items, total, page, limit }`, com `limit` máximo de 100. Remoções retornam 204. A documentação interativa está em `/docs`. Há exemplos prontos em [`requests.http`](requests.http) (VS Code e JetBrains) e uma collection do Postman em [`postman/fleet-management.postman_collection.json`](postman/fleet-management.postman_collection.json). Na collection, o `Auth / Login` guarda o token na variável `token` e todas as outras requisições o usam automaticamente. A pasta `Limpeza` remove os dados criados pelo fluxo.

## Cache (Redis)

Os diagramas de leitura, escrita e invalidação estão em [`docs/arquitetura.md`](docs/arquitetura.md#2-cache-de-veículos-redis).

- As consultas de veículos (`GET /vehicles` e `GET /vehicles/:id`) usam o decorator `@Cached({ namespace, ttlConfigKey, perUser? })`.
- A chave é composta por namespace, versão do namespace, método, rota e querystring ordenada. Com `perUser: true`, o id do usuário entra na chave.
- A expiração vem de `CACHE_VEHICLES_TTL`.
- `@InvalidatesCache('vehicles')` nas rotas de criação, atualização e remoção de veículos incrementa a versão do namespace. As chaves antigas deixam de ser lidas e expiram pelo TTL. Atualizar uma brand ou um model também invalida o cache de veículos, porque as respostas trazem esses nomes.
- Se o Redis estiver fora do ar, a requisição segue direto para o banco.
- Limitação: a invalidação acontece no nível do controller. Uma escrita feita fora das rotas HTTP não invalida o cache.

## Mensageria e auditoria

O desenho das filas, o fluxo de uma mensagem e o tratamento de falhas estão em [`docs/arquitetura.md`](docs/arquitetura.md#3-auditoria-por-mensageria).

Cada requisição (exceto `/health`) gera um evento publicado no exchange `fleet.events` do RabbitMQ, com a routing key `audit.request`. O evento traz método, rota, querystring, corpo, status, duração, usuário, IP e user agent. Campos cujo nome contém `password`, `secret`, `token` ou `authorization` são substituídos por `[REDACTED]`.

Um consumer lê a fila `audit.requests` e grava cada evento na coleção `audit_logs` do MongoDB. Se a gravação falhar, a mensagem vai para a fila `audit.requests.dead`. A publicação não bloqueia nem derruba a requisição.

Consulta de exemplo:

```bash
docker exec fleet-mongodb mongosh -u fleet -p fleet-mongo-dev --authenticationDatabase admin fleet_audit \
  --eval "db.audit_logs.find({}, {_id:0}).sort({occurredAt:-1}).limit(5)"
```

## Seed

O `seed_vehicles.json` na raiz contém 20 veículos com brand e model. O seed cria as brands e os models que ainda não existem e ignora veículos cuja placa já esteja cadastrada. Todos os registros são validados com as mesmas regras da API antes de serem gravados.

## Testes

- `npm test`: testes unitários dos UseCases, das validações, do cache, do consumer e do middleware de auditoria.
- `npm run test:cov`: mesmo conjunto com cobertura. Os limites mínimos são 90% de linhas, instruções e funções e 80% de ramos. Ficam fora do relatório os arquivos de montagem (módulos, entities, DTOs, controllers, repositórios de persistência e migrations), exercitados pelos testes de integração.
- `npm run test:e2e`: testes de integração contra SQL Server, Redis, RabbitMQ e MongoDB reais. Cobrem autenticação, o CRUD completo, o cache, a publicação e a gravação da auditoria. Rode `npm run infra:up` e `npm run db:setup` antes.
