# Project Zero

Esqueleto inicial (Fase 0) de um MMORPG em Unreal Engine 5.8, com backend em TypeScript/Node 24.

Visão: um mundo de fantasia no estilo anime/cartoon, inspirado em Talents, armas Talent, seres lendários e mitologia. O cliente UE5 renderiza e envia intenção. O servidor decide tudo. Nada de estado durável vive só na memória de um processo.

## Mapa curto da arquitetura

```
Jogador -> Cliente UE5 --UDP+DTLS--> Shard UE5 (servidor dedicado, 30 Hz)
Jogador -> Cliente UE5 --HTTPS-----> Gateway -> Backend (monolito modular)
Shard UE5 --gRPC/HTTPS + mTLS----> Backend
Backend -> PostgreSQL (fonte da verdade)
Backend -> Valkey (sessões, leaderboards, rate limit)
Backend -> NATS JetStream (eventos assíncronos, padrão outbox)
Patches: armazenamento de objetos -> CDN -> cliente
```

Princípios do plano, resumidos:

1. O cliente mente. Posição, dano, moeda, inventário, RNG e progresso são decididos e validados no servidor.
2. Shard é descartável. Nenhum estado durável vive só na memória do processo.
3. Postgres é a verdade. Cache acelera leitura, mas nunca cria dinheiro.
4. Portátil por desenho. O servidor nasce como contêiner Docker, com adaptador fino de hospedagem.

## Como rodar local

Pré-requisitos:

- Node 24 (o backend roda com `node --watch`, sem framework)
- Docker Desktop (opcional; sem ele o backend sobe em modo degraded)
- Unreal Engine 5.8 (só para abrir o projeto `game/`)

Passos:

```powershell
# Windows
.\scripts\dev-up.ps1
```

```bash
# Linux/macOS
./scripts/dev-up.sh
```

O script checa Node e Docker. Se o Docker estiver presente, sobe Postgres, Valkey, NATS, S3 (Moto), Prometheus e Grafana com `docker compose up -d` e roda as migrations. Se não estiver, sobe só o backend em modo degraded, sem banco.

Backend em `http://localhost:8080`:

- `GET /health` sempre responde 200
- `GET /ready` responde 200 quando o Postgres responde, e 503 (degraded) sem banco
- `POST /v1/auth/dev-login` só existe com `NODE_ENV=development`

Copie `.env.example` para `.env` antes de rodar. Nunca commite o `.env`.

## Estrutura de pastas

```
project-zero/
  backend/            API e lógica de jogo (TypeScript, sem framework)
    src/
      server.ts       HTTP server, rotas, middleware
      migrate.ts      aplica as migrations em ordem
      lib/            db, router, ratelimit, events
      modules/        auth, characters, inventory, guilds, chat,
                      leaderboard, matchmaking
    migrations/       SQL versionado (schema_version)
    tests/            node:test
  game/               Projeto Unreal Engine 5.8 (C++)
    Config/           DefaultEngine.ini, DefaultGame.ini
    Source/           ProjectZero (Game) e ProjectZeroServer
  docs/               ARCHITECTURE.md, SECURITY.md
  scripts/            dev-up.ps1, dev-up.sh
  monitoring/         prometheus.yml (config mínima)
  docker-compose.yml  Postgres, Valkey, NATS, S3 (Moto), Prometheus, Grafana
```

## Regras de segurança, resumidas

- Nunca commitar segredo. O `.env` fica fora do git.
- O login de desenvolvimento só existe em `NODE_ENV=development`.
- O cliente nunca decide nada. Toda regra de jogo roda no servidor.
- Sem PDBs no build do cliente.
- Tráfego de jogo com DTLS, resto com TLS.
- Senhas reais, quando chegarem, usam Argon2id.

Detalhe completo em `docs/SECURITY.md` e `docs/ARCHITECTURE.md`.
