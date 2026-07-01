using Xunit;

namespace DevTracker.EntityFrameworkCore;

[CollectionDefinition(DevTrackerTestConsts.CollectionDefinitionName)]
public class DevTrackerEntityFrameworkCoreCollection : ICollectionFixture<DevTrackerEntityFrameworkCoreFixture>
{

}
