using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Volo.Abp.EntityFrameworkCore.Modeling;

namespace DevTracker.EntityFrameworkCore;

/// <summary>
/// Helpers used by every bounded context's <c>IEntityTypeConfiguration</c> so that
/// table naming (App prefix + configured schema) and ABP base-class mapping are
/// applied identically everywhere.
/// </summary>
public static class DevTrackerEntityConfigurationExtensions
{
    /// <summary>
    /// Maps the entity to table <c>App{tableName}</c> in the configured schema and
    /// applies ABP's convention configuration for base auditing/multi-tenancy props.
    /// </summary>
    public static EntityTypeBuilder<TEntity> ConfigureDevTracker<TEntity>(
        this EntityTypeBuilder<TEntity> b,
        string tableName)
        where TEntity : class
    {
        b.ToTable(DevTrackerConsts.DbTablePrefix + tableName, DevTrackerConsts.DbSchema);
        b.ConfigureByConvention();
        return b;
    }
}
