using DevTracker.EntityFrameworkCore;
using Volo.Abp.Autofac;
using Volo.Abp.Modularity;

namespace DevTracker.DbMigrator;

[DependsOn(
    typeof(AbpAutofacModule),
    typeof(DevTrackerEntityFrameworkCoreModule),
    typeof(DevTrackerApplicationContractsModule)
    )]
public class DevTrackerDbMigratorModule : AbpModule
{
}
