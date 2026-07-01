using System.Threading.Tasks;

namespace DevTracker.Data;

public interface IDevTrackerDbSchemaMigrator
{
    Task MigrateAsync();
}
