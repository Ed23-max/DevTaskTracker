using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Guids;
using Volo.Abp.Identity;
using Volo.Abp.MultiTenancy;

namespace DevTracker.Access;

/// <summary>
/// Idempotently ensures the twelve built-in DevTracker roles (see roles.md) exist.
/// It only guarantees the roles are present; it deliberately does NOT grant any
/// permissions to them — a central integration step assigns role→permission grants
/// once every bounded context has registered its permission definitions.
/// </summary>
public class DevTrackerRoleDataSeedContributor : IDataSeedContributor, ITransientDependency
{
    private readonly IIdentityRoleRepository _roleRepository;
    private readonly IdentityRoleManager _roleManager;
    private readonly IGuidGenerator _guidGenerator;
    private readonly ICurrentTenant _currentTenant;

    public DevTrackerRoleDataSeedContributor(
        IIdentityRoleRepository roleRepository,
        IdentityRoleManager roleManager,
        IGuidGenerator guidGenerator,
        ICurrentTenant currentTenant)
    {
        _roleRepository = roleRepository;
        _roleManager = roleManager;
        _guidGenerator = guidGenerator;
        _currentTenant = currentTenant;
    }

    public async Task SeedAsync(DataSeedContext context)
    {
        using (_currentTenant.Change(context?.TenantId))
        {
            foreach (var roleName in DevTrackerRoles.All)
            {
                var normalizedName = _roleManager.NormalizeKey(roleName);
                var existing = await _roleRepository.FindByNormalizedNameAsync(normalizedName);
                if (existing != null)
                {
                    continue;
                }

                var role = new IdentityRole(_guidGenerator.Create(), roleName, context?.TenantId)
                {
                    IsStatic = true,
                    IsPublic = true
                };

                (await _roleManager.CreateAsync(role)).CheckErrors();
            }
        }
    }
}
