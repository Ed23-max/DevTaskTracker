using DevTracker.Localization;
using Volo.Abp.Localization;
using Volo.Abp.Settings;

namespace DevTracker.Settings;

public class DevTrackerSettingDefinitionProvider : SettingDefinitionProvider
{
    public override void Define(ISettingDefinitionContext context)
    {
        // Partial-credit weight for the two-sided progress roll-up. Default 0.5: an item that is
        // DeveloperComplete but not yet QaVerified contributes ~50% to the blended "credited" figure.
        context.Add(
            new SettingDefinition(
                DevTrackerSettings.Progress.DeveloperCompleteWeight,
                defaultValue: "0.5",
                displayName: L("Setting:Progress.DeveloperCompleteWeight"),
                description: L("Setting:Progress.DeveloperCompleteWeight.Description"),
                isVisibleToClients: true));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
