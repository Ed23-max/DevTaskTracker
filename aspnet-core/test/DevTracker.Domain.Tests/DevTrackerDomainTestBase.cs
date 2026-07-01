using Volo.Abp.Modularity;

namespace DevTracker;

/* Inherit from this class for your domain layer tests. */
public abstract class DevTrackerDomainTestBase<TStartupModule> : DevTrackerTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{

}
