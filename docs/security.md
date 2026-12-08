# Segurança - Project Zero (Fase 0)

Regras que valem desde o primeiro commit. O plano completo está no documento de arquitetura e segurança do MMORPG UE5.

## Segredos

- Nunca commitar segredo. Nenhuma senha, token, chave de API ou certificado entra no git.
- O `.env` fica fora do git (ver `.gitignore`). O `.env.example` só tem valores de desenvolvimento.
- Valores de desenvolvimento são marcados "DEV ONLY, nunca usar em produção".
- Em produção, segredos vivem no gerenciador de segredos do provedor, nunca em arquivo no repo.

## Autenticação

- O login de desenvolvimento (`POST /v1/auth/dev-login`) só existe com `NODE_ENV=development`. Em qualquer outro ambiente a rota responde 404.
- O token dev é falso e só serve para testar o fluxo local. Nunca aceitar esse token em produção.
- Quando a autenticação real chegar: senhas com Argon2id, mínimo de 15 caracteres, sem regras de composição nem rotação forçada, com lista de senhas vazadas bloqueada. Login por authorization code com PKCE (OAuth2), nunca por senha direta em API de jogo.
- Sessões em Valkey, com expiração. O token de conexão com o shard é de uso único.

## Autoridade do servidor

- O cliente nunca decide nada. Ele envia intenção, o servidor valida e decide.
- Posição, dano, moeda, inventário, RNG e progresso reportados pelo cliente são rejeitados por padrão.
- Relevância também é segurança: o servidor só replica para um cliente o que ele pode ver. Posição replicada pode ser lida por wallhack mesmo sem ser renderizada.
- Economia: toda mudança de saldo ou item roda em transação ACID no Postgres, com chave de idempotência e registro em `economy_events` (append-only, nunca atualizado nem apagado).

## Rede e cliente

- Tráfego de jogo com DTLS (UDP). Todo o resto com TLS.
- Comunicação shard para backend com mTLS.
- Sem PDBs no build do cliente. PDB facilita drasticamente a engenharia reversa.
- Código só de servidor não entra no build do cliente. Use `UE_SERVER` e `WITH_SERVER_CODE` para separar.
- Easy Anti-Cheat via EOS quando o cliente real chegar.

## API

- Rate limit por IP no gateway (nesta fase, token bucket em memória no backend; em produção, Valkey).
- Corpo JSON limitado a 1 MB.
- Toda resposta carrega `x-request-id` para rastrear o pedido nos logs.
- Logs em JSON, sem dados sensíveis (sem senha, sem token, sem dados de pagamento).
