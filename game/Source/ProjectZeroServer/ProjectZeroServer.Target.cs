// ProjectZeroServer.Target.cs - Project Zero (Fase 0)
// Dedicated server target. LinuxServer build, headless, Shipping in
// production and Development in QA.

using UnrealBuildTool;

public class ProjectZeroServerTarget : TargetRules
{
	public ProjectZeroServerTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Server;
		DefaultBuildSettings = BuildSettingsVersion.V7;
		IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_8;
		ExtraModuleNames.AddRange(new string[] { "ProjectZero" });
	}
}
