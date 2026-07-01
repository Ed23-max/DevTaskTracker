using DevTracker.Samples;
using Xunit;

namespace DevTracker.EntityFrameworkCore.Applications;

[Collection(DevTrackerTestConsts.CollectionDefinitionName)]
public class EfCoreSampleAppServiceTests : SampleAppServiceTests<DevTrackerEntityFrameworkCoreTestModule>
{

}
