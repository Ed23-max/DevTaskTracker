using Microsoft.Extensions.Localization;
using DevTracker.Localization;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Ui.Branding;

namespace DevTracker;

[Dependency(ReplaceServices = true)]
public class DevTrackerBrandingProvider : DefaultBrandingProvider
{
    private IStringLocalizer<DevTrackerResource> _localizer;

    public DevTrackerBrandingProvider(IStringLocalizer<DevTrackerResource> localizer)
    {
        _localizer = localizer;
    }

    public override string AppName => _localizer["AppName"];
}
