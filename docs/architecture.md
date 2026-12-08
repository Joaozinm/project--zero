# Arquitetura - Project Zero (Fase 0)

Resumo do plano de arquitetura e segurança do MMORPG UE5, na versão mais simples que já permite começar o desenvolvimento.

## Os 4 princípios

1. **O cliente mente.** O cliente envia intenção (mover, atacar, comprar). Posição, dano, moeda, inventário, RNG e progresso são decididos e validados no servidor.
2. **Shard é descartável.** Nenhum estado durável vive só na memória do processo. Se um shard cai, o backend reconstrói a partir do último checkpoint e do log de eventos.
3. **Postgres é a verdade.** Cache acelera leitura, mas nunca cria dinheiro. Saldo e inventário só mudam em transação ACID, com chave de idempotência e trilha de auditoria.
4. **Portátil por desenho.** O servidor nasce como contêiner Docker, com adaptador fino de hospedagem. Fornecedor morre, o jogo não pode morrer junto.

## Mapa textual (Fase 0)

```
Cliente UE5 --UDP+DTLS--> Shard UE5 (30 Hz, 1 processo por zona)
Cliente UE5 --HTTPS-----> Gateway -> Backend (monolito modular)
Shard UE5 --gRPC/HTTPS + mTLS----> Backend
Backend -> PostgreSQL (fonte da verdade)
Backend -> Valkey (sessões, leaderboards, rate limit)
Backend -> NATS JetStream (eventos assíncronos, padrão outbox)
Patches: objetos -> CDN -> cliente
Observabilidade: Prometheus, Grafana, Loki, Tempo
```

Nesta fase, só existe o esqueleto: o backend responde `/health` e `/ready`, os módulos registram rotas stub (501), o banco tem as tabelas base, e o projeto UE sobe um servidor dedicado mínimo.

## Decisões desta fase

| Decisão | Motivo |
|---|---|
| Backend em TypeScript/Node 24, sem framework | É o que roda no PC de desenvolvimento hoje, sem Docker e sem Go. O `node:http` basta para o esqueleto. |
| PostgreSQL como fonte da verdade | Contas, personagens, inventário e economia em transações ACID, com `economy_events` append-only. |
| Valkey para velocidade | Sessões, leaderboards ao vivo (sorted sets) e contadores de rate limit. Nunca autoridade sobre saldo. |
| NATS JetStream para eventos | Eventos assíncronos (auditoria, notificações, analytics) pelo padrão outbox. |
| UE 5.8 fixada | Versão instalada no PC de desenvolvimento. Não perseguir versão nova no meio do trabalho. |
| Monolito modular, não microsserviços | Um único deployável, módulos com fronteiras rígidas (sem tocar as tabelas uns dos outros). Extração só quando um módulo bater num teto medido. |

## Módulos do backend

- `auth`: conta e login (hoje só o dev-login, em desenvolvimento).
- `characters`: personagens por conta e por shard.
- `inventory`: inventário e economia, com idempotência.
- `guilds`: guildas.
- `chat`: chat com moderação no servidor.
- `leaderboard`: rankings ao vivo (Valkey) sobre valores do Postgres.
- `matchmaking`: filas e alocação de instâncias.

## O que NÃO está aqui ainda

- Shards reais com jogadores (só o GameMode mínimo que loga).
- EOS: identidade, amigos, presença e Easy Anti-Cheat.
- Patches por CDN e manifesto versionado.
- Replication Graph, dormancy, Iris e World Partition.
- Alocador de shard e token de conexão de uso único.
- gRPC/mTLS entre shard e backend (hoje só HTTP local).
- Autenticação real (Argon2id, sessões em Valkey).
- Observabilidade completa (Prometheus e Grafana sobem no compose, mas o backend ainda não expõe métricas).
