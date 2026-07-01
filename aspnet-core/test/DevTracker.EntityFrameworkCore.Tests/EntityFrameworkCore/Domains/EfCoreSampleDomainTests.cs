using DevTracker.Samples;
using Xunit;

namespace DevTracker.EntityFrameworkCore.Domains;

[Collection(DevTrackerTestConsts.CollectionDefinitionName)]
public class EfCoreSampleDomainTests : SampleDomainTests<DevTrackerEntityFrameworkCoreTestModule>
{

}
