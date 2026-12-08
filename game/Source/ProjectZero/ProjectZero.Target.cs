// ProjectZero.Target.cs - Project Zero (Fase 0)

using UnrealBuildTool;

public class ProjectZeroTarget : TargetRules
{
	public ProjectZeroTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Game;
		DefaultBuildSettings = BuildSettingsVersion.V5;
		ExtraModuleNames.AddRange(new string[] { "ProjectZero" });
	}
}
