// ProjectZeroGameMode.h - Project Zero (Fase 0)

#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "ProjectZeroGameMode.generated.h"

// Minimal game mode for the dedicated server skeleton.
// No assets, no Blueprints, no default pawn yet.
UCLASS()
class PROJECTZERO_API AProjectZeroGameMode : public AGameModeBase
{
	GENERATED_BODY()

public:
	AProjectZeroGameMode();

protected:
	virtual void BeginPlay() override;
};
