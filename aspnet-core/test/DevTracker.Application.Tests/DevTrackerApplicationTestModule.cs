using Volo.Abp.Modularity;

namespace DevTracker;

[DependsOn(
    typeof(DevTrackerApplicationModule),
    typeof(DevTrackerDomainTestModule)
)]
public class DevTrackerApplicationTestModule : AbpModule
{

}
