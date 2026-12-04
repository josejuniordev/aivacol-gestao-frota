# Gestão de Frota - Backend (Aivacol)

Backend do módulo de Gestão de Frota. Stack: Node.js 18+, NestJS 10+, TypeORM, SQL Server, JWT, Redis, Jest.
Bônus: RabbitMQ, auditoria em MongoDB e Docker.

> Este README está em construção e será completado ao longo das fases do plano abaixo.

## Credenciais de acesso (teste)

Criadas pelo seed de banco. Por se tratar de um teste técnico, ficam expostas de propósito.

| Campo | Valor |
|---|---|
| Usuário | `aivacol` |
| Senha | `jV8a8r@DFXNT7#_Apcz` |

No banco a senha é armazenada com hash bcrypt. O valor em texto vem da variável de ambiente `SEED_USER_PASSWORD`.

## Arquitetura

- Um UseCase por ação. Escritas (POST, PUT, PATCH, DELETE) são Commands. Leituras (GET) são Queries.
- O controller valida o DTO, monta o Command ou a Query e chama `useCase.execute(...)` diretamente.
- Cache Redis aplicado por decorator e interceptor nas rotas GET de veículos, com invalidação nas escritas.

## Relação entre entidades

`brands` 1 — N `models` 1 — N `vehicles`

Observação: a tabela `models` do enunciado não lista `brand_id`. Ele foi adicionado como obrigatório, já que brands fazem parte do escopo bônus.

## Plano de desenvolvimento

0. Fundação (NestJS, config, estrutura, Compose mínimo)
1. Auth e users (JWT, seed do `aivacol`)
2. Brands
3. Models
4. Vehicles e `seed_vehicles.json`
5. Cache Redis
6. Docker (multistage e Compose completo)
7. RabbitMQ
8. Auditoria no MongoDB
9. Fechamento (cobertura, README final)
