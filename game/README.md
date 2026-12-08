# Project Zero - jogo (Unreal Engine 5.8)

Projeto UE 5.8, Fase 0: esqueleto do jogo, sem assets, sem Blueprint, sem conteúdo. O objetivo desta fase é provar que o projeto abre, compila e sobe um servidor dedicado mínimo.

## Como abrir na UE 5.8

1. Instale a Unreal Engine 5.8 (Epic Games Launcher, ou build a partir do código-fonte).
2. Clique com o botão direito em `ProjectZero.uproject` e escolha **Generate Visual Studio project files**.
3. Abra `ProjectZero.sln` no Visual Studio 2022 e compile a configuração **Development Editor**.
4. Abra o projeto no editor com o botão **Open** do arquivo `.uproject`.

Sem Visual Studio instalado, o editor também gera os arquivos de projeto ao abrir o `.uproject` pela primeira vez.

## PIE com servidor dedicado (2+ jogadores)

No editor, em **Play > Advanced Settings**:

1. Marque **Run Dedicated Server**.
2. Em **Number of Players**, coloque 2 ou mais.
3. Em **Net Mode**, escolha **Play As Client** para os clientes e deixe o servidor dedicado rodando.

O servidor dedicado usa o target `ProjectZeroServer` e o GameMode `AProjectZeroGameMode`, que só registra no log:

```
ProjectZero dedicated server running
```

Para rodar o servidor dedicado por linha de comando (build Development Server):

```powershell
.\Binaries\Win64\ProjectZeroServer.exe -log
```

## O que ainda falta

- **Replication Graph** com GridSpatialization2D e dormancy (ver `Config/DefaultEngine.ini`).
- **World Partition** e handoff de zona entre shards via backend.
- **Iris replication**, avaliado em branch com contagens reais de atores.
- **EOS**: identidade, amigos, presença e Easy Anti-Cheat.
- **Gameplay**: pawn do jogador, movimento, combate, Talents e armas Talent.
- **Adaptador de hospedagem** (GameLift, Agones ou host sem SDK) atrás de uma interface, nunca importado direto pela simulação.
