using Microsoft.EntityFrameworkCore;
using Volo.Abp.AuditLogging.EntityFrameworkCore;
using Volo.Abp.BackgroundJobs.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.EntityFrameworkCore;
using Volo.Abp.FeatureManagement.EntityFrameworkCore;
using Volo.Abp.Identity;
using Volo.Abp.Identity.EntityFrameworkCore;
using Volo.Abp.OpenIddict.EntityFrameworkCore;
using Volo.Abp.PermissionManagement.EntityFrameworkCore;
using Volo.Abp.SettingManagement.EntityFrameworkCore;
using Volo.Abp.TenantManagement;
using Volo.Abp.TenantManagement.EntityFrameworkCore;

namespace DevTracker.EntityFrameworkCore;

[ReplaceDbContext(typeof(IIdentityDbContext))]
[ReplaceDbContext(typeof(ITenantManagementDbContext))]
[ConnectionStringName("Default")]
public class DevTrackerDbContext :
    AbpDbContext<DevTrackerDbContext>,
    IIdentityDbContext,
    ITenantManagementDbContext
{
    /* Add DbSet properties for your Aggregate Roots / Entities here. */

    #region Entities from the modules

    /* Notice: We only implemented IIdentityDbContext and ITenantManagementDbContext
     * and replaced them for this DbContext. This allows you to perform JOIN
     * queries for the entities of these modules over the repositories easily. You
     * typically don't need that for other modules. But, if you need, you can
     * implement the DbContext interface of the needed module and use ReplaceDbContext
     * attribute just like IIdentityDbContext and ITenantManagementDbContext.
     *
     * More info: Replacing a DbContext of a module ensures that the related module
     * uses this DbContext on runtime. Otherwise, it will use its own DbContext class.
     */

    //Identity
    public DbSet<IdentityUser> Users { get; set; }
    public DbSet<IdentityRole> Roles { get; set; }
    public DbSet<IdentityClaimType> ClaimTypes { get; set; }
    public DbSet<OrganizationUnit> OrganizationUnits { get; set; }
    public DbSet<IdentitySecurityLog> SecurityLogs { get; set; }
    public DbSet<IdentityLinkUser> LinkUsers { get; set; }
    public DbSet<IdentityUserDelegation> UserDelegations { get; set; }
    public DbSet<IdentitySession> Sessions { get; set; }
    // Tenant Management
    public DbSet<Tenant> Tenants { get; set; }
    public DbSet<TenantConnectionString> TenantConnectionStrings { get; set; }

    #endregion

    #region DevTracker aggregate roots
    // Declared so ABP registers default IRepository<T, Guid> for each aggregate root.
    // (Entity mapping itself is applied via ApplyConfigurationsFromAssembly.)

    // Hierarchy
    public DbSet<DevTracker.Hierarchy.Workspace> Workspaces { get; set; } = null!;
    public DbSet<DevTracker.Hierarchy.Project> Projects { get; set; } = null!;
    public DbSet<DevTracker.Hierarchy.Process> Processes { get; set; } = null!;
    public DbSet<DevTracker.Hierarchy.Module> Modules { get; set; } = null!;
    public DbSet<DevTracker.Hierarchy.WorkItem> WorkItems { get; set; } = null!;
    public DbSet<DevTracker.Hierarchy.QaFeedback> QaFeedback { get; set; } = null!;

    // Collaboration
    public DbSet<DevTracker.Collaboration.Comment> Comments { get; set; } = null!;
    public DbSet<DevTracker.Collaboration.Attachment> Attachments { get; set; } = null!;
    public DbSet<DevTracker.Collaboration.Checklist> Checklists { get; set; } = null!;
    public DbSet<DevTracker.Collaboration.Label> Labels { get; set; } = null!;
    public DbSet<DevTracker.Collaboration.WorkItemLink> WorkItemLinks { get; set; } = null!;
    public DbSet<DevTracker.Collaboration.TimeLog> TimeLogs { get; set; } = null!;
    public DbSet<DevTracker.Collaboration.Watcher> Watchers { get; set; } = null!;
    public DbSet<DevTracker.Collaboration.ActivityLog> ActivityLogs { get; set; } = null!;
    public DbSet<DevTracker.Collaboration.AttachmentContent> AttachmentContents { get; set; } = null!;
    public DbSet<DevTracker.Collaboration.WorkItemLabel> WorkItemLabels { get; set; } = null!;

    // Agile
    public DbSet<DevTracker.Agile.Sprint> Sprints { get; set; } = null!;
    public DbSet<DevTracker.Agile.Board> Boards { get; set; } = null!;
    public DbSet<DevTracker.Agile.Milestone> Milestones { get; set; } = null!;
    public DbSet<DevTracker.Agile.Release> Releases { get; set; } = null!;
    public DbSet<DevTracker.Agile.Goal> Goals { get; set; } = null!;
    public DbSet<DevTracker.Agile.Roadmap> Roadmaps { get; set; } = null!;

    // Organization
    public DbSet<DevTracker.Organization.Department> Departments { get; set; } = null!;
    public DbSet<DevTracker.Organization.Team> Teams { get; set; } = null!;
    public DbSet<DevTracker.Organization.ProjectMembership> ProjectMemberships { get; set; } = null!;
    public DbSet<DevTracker.Organization.Invitation> Invitations { get; set; } = null!;
    public DbSet<DevTracker.Organization.MemberProfile> MemberProfiles { get; set; } = null!;

    // Engagement
    public DbSet<DevTracker.Engagement.Standup> Standups { get; set; } = null!;
    public DbSet<DevTracker.Engagement.Notification> Notifications { get; set; } = null!;
    public DbSet<DevTracker.Engagement.SavedFilter> SavedFilters { get; set; } = null!;

    // Access
    public DbSet<DevTracker.Access.ResourceMember> ResourceMembers { get; set; } = null!;
    public DbSet<DevTracker.Access.PermissionAuditLog> PermissionAuditLogs { get; set; } = null!;

    // Phase 2
    public DbSet<DevTracker.Engagement.Walkthroughs.Walkthrough> Walkthroughs { get; set; } = null!;
    public DbSet<DevTracker.Engagement.Walkthroughs.WalkthroughNote> WalkthroughNotes { get; set; } = null!;
    public DbSet<DevTracker.Collaboration.ReferenceLink> ReferenceLinks { get; set; } = null!;
    public DbSet<DevTracker.Git.Commit> Commits { get; set; } = null!;
    public DbSet<DevTracker.Templates.ProcessTemplate> ProcessTemplates { get; set; } = null!;
    public DbSet<DevTracker.Templates.ProcessTemplateItem> ProcessTemplateItems { get; set; } = null!;

    #endregion

    public DevTrackerDbContext(DbContextOptions<DevTrackerDbContext> options)
        : base(options)
    {

    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        /* Include modules to your migration db context */

        builder.ConfigurePermissionManagement();
        builder.ConfigureSettingManagement();
        builder.ConfigureBackgroundJobs();
        builder.ConfigureAuditLogging();
        builder.ConfigureIdentity();
        builder.ConfigureOpenIddict();
        builder.ConfigureFeatureManagement();
        builder.ConfigureTenantManagement();

        /* Configure your own tables/entities inside here.
         *
         * Each bounded context registers its entities via an IEntityTypeConfiguration<T>
         * placed under EntityFrameworkCore/<Context>/. They are all applied here by
         * assembly scan, so new entities never require editing this shared file. */

        builder.ApplyConfigurationsFromAssembly(typeof(DevTrackerDbContext).Assembly);
    }
}
