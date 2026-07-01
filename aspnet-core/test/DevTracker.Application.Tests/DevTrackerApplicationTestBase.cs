using Volo.Abp.Modularity;

namespace DevTracker;

public abstract class DevTrackerApplicationTestBase<TStartupModule> : DevTrackerTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{

}
