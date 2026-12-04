# Arquitetura: fluxos principais

Este documento detalha os três fluxos que são mais difíceis de entender só lendo o código: o ciclo de vida de uma requisição, o cache de veículos e a auditoria por mensageria. Os diagramas usam Mermaid e são renderizados pelo GitHub.

## 1. Ciclo de vida de uma requisição

```mermaid
flowchart LR
    client([Cliente]) --> helmet[Helmet]
    helmet --> audit[AuditMiddleware]
    audit --> router[Roteamento e versão /v1]
    router --> guard[JwtAuthGuard]
    guard --> cache[HttpCacheInterceptor]
    cache --> pipe[ValidationPipe]
    pipe --> controller[Controller]
    controller --> usecase[UseCase]
    usecase --> repo[Repositório TypeORM]
    repo --> sql[(SQL Server)]
    usecase -. erro de domínio .-> filter[DomainExceptionFilter]
    guard -. 401 .-> filter
    pipe -. 400 .-> filter
    filter --> client
    controller --> client
    audit -. ao terminar a resposta .-> publish[Publica evento de auditoria]
```

Pontos importantes:

- O `AuditMiddleware` roda antes do guard. Por isso ele registra também as requisições rejeitadas (401, 404, 400). Ele só fica à espera do fim da resposta e então publica o evento, sem atrasar a requisição.
- O guard JWT é global. Só as rotas marcadas com `@Public()` (login e health) passam sem token.
- O controller apenas monta o Command ou a Query e chama o UseCase. Regras de negócio e acesso a dados ficam no UseCase e no repositório.
- Erros de domínio (`NotFoundError`, `ConflictError`, `BusinessRuleError`, `InvalidCredentialsError`) são traduzidos para 404, 409, 422 e 401 pelo `DomainExceptionFilter`. Qualquer outro erro vira 500 sem detalhes.

## 2. Cache de veículos (Redis)

### Chaves

O cache guarda respostas inteiras, com várias variações por rota, filtros e paginação. Invalidar chave por chave exigiria varrer o Redis (`KEYS` ou `SCAN`), o que é lento. Por isso cada namespace tem um **número de versão**, e esse número faz parte de todas as chaves do namespace.

| Chave | Conteúdo |
|---|---|
| `cache:version:vehicles` | Versão atual do namespace (ausente significa 0) |
| `cache:vehicles:v3:shared:GET:/v1/vehicles?limit="10"&page="1"` | Resposta de uma listagem, com a querystring em ordem alfabética |
| `cache:vehicles:v3:shared:GET:/v1/vehicles/8?` | Resposta de uma consulta por id |

Com `perUser: true` no decorator, `shared` vira `user:<id>`, e cada usuário passa a ter o seu cache. Hoje os veículos são dados compartilhados, então a opção fica desligada.

### Leitura

```mermaid
sequenceDiagram
    participant C as Cliente
    participant I as HttpCacheInterceptor
    participant R as Redis
    participant U as UseCase
    C->>I: GET /v1/vehicles?limit=10
    I->>R: GET cache:version:vehicles
    R-->>I: 3
    I->>R: GET cache:vehicles:v3:shared:GET:/v1/vehicles?limit="10"
    alt Chave existe
        R-->>I: resposta guardada
        I-->>C: 200 (sem tocar no banco)
    else Chave não existe
        I->>U: executa o UseCase
        U-->>I: resultado
        I->>R: SET chave valor EX CACHE_VEHICLES_TTL
        I-->>C: 200
    end
```

### Escrita e invalidação

```mermaid
sequenceDiagram
    participant C as Cliente
    participant I as HttpCacheInterceptor
    participant U as UseCase
    participant R as Redis
    C->>I: POST /v1/vehicles
    I->>U: executa o UseCase
    U-->>I: veículo criado
    I->>R: INCR cache:version:vehicles
    R-->>I: 4
    I-->>C: 201
```

Depois do `INCR`, as leituras passam a procurar chaves com `v4`. As chaves `v3` deixam de ser lidas e expiram sozinhas pelo TTL.

Esse contador é incrementado depois que o UseCase conclui com sucesso, e antes da resposta ser enviada. Quem lê logo em seguida já enxerga a versão nova. Uma leitura que estava em andamento durante a escrita pode gravar seu resultado antigo, mas ele vai para a chave da versão antiga, que ninguém mais lê.

### Regras

- Rotas com cache: `GET /v1/vehicles` e `GET /v1/vehicles/:id`.
- Rotas que invalidam: `POST`, `PUT` e `DELETE` de veículos. Atualizar uma brand ou um model também invalida, porque as respostas de veículos trazem esses nomes.
- O TTL vem de `CACHE_VEHICLES_TTL`, em segundos.
- Se o Redis estiver fora do ar, a requisição segue direto para o banco e um aviso vai para o log. O cache nunca derruba a API.
- Limitação: a invalidação acontece no controller. Uma escrita feita fora das rotas HTTP não invalida o cache.

## 3. Auditoria por mensageria

### Topologia

```mermaid
flowchart LR
    app[API] -->|"routing key audit.request"| ex{{"fleet.events (topic)"}}
    ex --> q[["audit.requests (fila durável)"]]
    q --> consumer[Consumer prefetch 20]
    consumer --> uc[PersistAuditEventUseCase]
    uc --> mongo[("MongoDB audit_logs")]
    q -. consumer rejeita sem reenvio .-> dlx{{"fleet.events.dead (topic)"}}
    dlx --> dlq[["audit.requests.dead"]]
```

| Elemento | Tipo | Papel |
|---|---|---|
| `fleet.events` | Exchange topic, durável | Recebe os eventos publicados pela API |
| `audit.requests` | Fila durável | Ligada à routing key `audit.request`. Tem `fleet.events.dead` como destino das mensagens rejeitadas |
| `audit.requests.dead` | Fila durável | Guarda as mensagens que não puderam ser gravadas |
| `audit_logs` | Coleção do MongoDB | Registro final da auditoria |

A API e o consumer declaram o exchange e a fila. A declaração é idempotente, então a ordem de inicialização não importa. A API publica mesmo que ainda não exista fila: nesse caso a mensagem é descartada pelo exchange.

### Fluxo de uma mensagem

1. Ao terminar a resposta HTTP, o middleware monta o evento e chama o `RecordRequestAuditUseCase`, que mascara os campos sensíveis e publica.
2. O consumer lê a mensagem, e o `PersistAuditEventUseCase` grava o documento no MongoDB.
3. Se a gravação funcionar, o consumer confirma a mensagem (`ack`).
4. Se falhar, ele rejeita sem reenvio (`nack` com requeue falso). O RabbitMQ encaminha a mensagem para `audit.requests.dead`, para que ela não fique em laço infinito. Dá para inspecioná-la e reenviá-la pelo console em http://localhost:15672.
5. No encerramento, o consumer para de receber, espera as mensagens em andamento terminarem e só então fecha o canal. O MongoDB é fechado depois, para não perder gravações.

### Conteúdo do evento

```json
{
  "occurredAt": "2026-12-04T13:02:58.390Z",
  "method": "POST",
  "path": "/v1/auth/login",
  "query": {},
  "body": { "nickname": "aivacol", "password": "[REDACTED]" },
  "statusCode": 200,
  "durationMs": 71,
  "user": { "id": 1, "nickname": "aivacol" },
  "ip": "::1",
  "userAgent": "PostmanRuntime/7.43.0"
}
```

- Chaves cujo nome contém `password`, `secret`, `token` ou `authorization` são substituídas por `[REDACTED]`, em qualquer nível do corpo e da querystring.
- O `/health` não é auditado, para não gerar ruído com os healthchecks.
- A publicação nunca bloqueia nem derruba a requisição. Se o RabbitMQ estiver fora do ar, o erro vai para o log.

## 4. Dependências entre módulos

```mermaid
flowchart TD
    auth --> users
    models --> brands
    vehicles --> models
    audit
    shared["shared (cache, mensageria, erros)"]
    auth -.-> shared
    brands -.-> shared
    models -.-> shared
    vehicles -.-> shared
    audit -.-> shared
```

As dependências seguem uma direção só, sem ciclos. Para a regra de remoção (brand com models e model com veículos), os repositórios de brands e de models consultam a tabela dependente diretamente, em vez de importar o módulo dependente. Assim se evita a dependência circular.
