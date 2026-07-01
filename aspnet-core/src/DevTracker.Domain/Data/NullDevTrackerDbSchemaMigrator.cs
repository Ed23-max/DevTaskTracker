using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;

namespace DevTracker.Data;

/* This is used if database provider does't define
 * IDevTrackerDbSchemaMigrator implementation.
 */
public class NullDevTrackerDbSchemaMigrator : IDevTrackerDbSchemaMigrator, ITransientDependency
{
    public Task MigrateAsync()
    {
        return Task.CompletedTask;
    }
}
