// ProjectZero.Target.cs - Project Zero (Fase 0)

using UnrealBuildTool;

public class ProjectZeroTarget : TargetRules
{
	public ProjectZeroTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Game;
		DefaultBuildSettings = BuildSettingsVersion.V7;
		IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_8;
		ExtraModuleNames.AddRange(new string[] { "ProjectZero" });
	}
}
