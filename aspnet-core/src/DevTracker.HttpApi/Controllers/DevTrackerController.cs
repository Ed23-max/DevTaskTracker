using DevTracker.Localization;
using Volo.Abp.AspNetCore.Mvc;

namespace DevTracker.Controllers;

/* Inherit your controllers from this class.
 */
public abstract class DevTrackerController : AbpControllerBase
{
    protected DevTrackerController()
    {
        LocalizationResource = typeof(DevTrackerResource);
    }
}
