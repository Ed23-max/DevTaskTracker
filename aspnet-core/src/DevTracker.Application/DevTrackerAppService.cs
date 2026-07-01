using System;
using System.Collections.Generic;
using System.Text;
using DevTracker.Localization;
using Volo.Abp.Application.Services;

namespace DevTracker;

/* Inherit your application services from this class.
 */
public abstract class DevTrackerAppService : ApplicationService
{
    protected DevTrackerAppService()
    {
        LocalizationResource = typeof(DevTrackerResource);
    }
}
