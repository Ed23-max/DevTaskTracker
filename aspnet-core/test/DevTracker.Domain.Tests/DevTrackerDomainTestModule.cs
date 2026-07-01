using Volo.Abp.Modularity;

namespace DevTracker;

[DependsOn(
    typeof(DevTrackerDomainModule),
    typeof(DevTrackerTestBaseModule)
)]
public class DevTrackerDomainTestModule : AbpModule
{

}
