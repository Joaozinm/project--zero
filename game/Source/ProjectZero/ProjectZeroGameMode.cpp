// ProjectZeroGameMode.cpp - Project Zero (Fase 0)

#include "ProjectZeroGameMode.h"

AProjectZeroGameMode::AProjectZeroGameMode()
{
	// No DefaultPawnClass on purpose: Fase 0 has no player pawn yet.
	// The server only proves it boots and logs.
}

void AProjectZeroGameMode::BeginPlay()
{
	Super::BeginPlay();
	UE_LOG(LogTemp, Log, TEXT("ProjectZero dedicated server running"));
}
