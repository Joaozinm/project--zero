// ProjectZero.Build.cs - Project Zero (Fase 0)

using UnrealBuildTool;

public class ProjectZero : ModuleRules
{
	public ProjectZero(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

		PublicDependencyModuleNames.AddRange(new string[]
		{
			"Core",
			"CoreUObject",
			"Engine",
			"InputCore"
		});

		PrivateDependencyModuleNames.AddRange(new string[]
		{
			"OnlineSubsystem",
			"OnlineSubsystemUtils"
		});

		// Keep exceptions off: the game module does not need them.
		bEnableExceptions = false;
	}
}
