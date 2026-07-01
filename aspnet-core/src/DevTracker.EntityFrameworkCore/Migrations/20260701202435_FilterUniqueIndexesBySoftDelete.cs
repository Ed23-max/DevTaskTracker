using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DevTracker.Migrations
{
    /// <inheritdoc />
    public partial class FilterUniqueIndexesBySoftDelete : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AppWorkspaces_Slug",
                table: "AppWorkspaces");

            migrationBuilder.DropIndex(
                name: "IX_AppWorkItemLinks_SourceWorkItemId_TargetWorkItemId_Type",
                table: "AppWorkItemLinks");

            migrationBuilder.DropIndex(
                name: "IX_AppWatchers_EntityType_EntityId_UserId",
                table: "AppWatchers");

            migrationBuilder.DropIndex(
                name: "IX_AppStandups_ProjectId_UserId_Date",
                table: "AppStandups");

            migrationBuilder.DropIndex(
                name: "IX_AppResourceMembers_ResourceType_ResourceId_UserId_ScopeRole",
                table: "AppResourceMembers");

            migrationBuilder.DropIndex(
                name: "IX_AppProjects_WorkspaceId_Key",
                table: "AppProjects");

            migrationBuilder.DropIndex(
                name: "IX_AppProjectMemberships_ProjectId_UserId",
                table: "AppProjectMemberships");

            migrationBuilder.DropIndex(
                name: "IX_AppMemberProfiles_UserId",
                table: "AppMemberProfiles");

            migrationBuilder.DropIndex(
                name: "IX_AppInvitations_Token",
                table: "AppInvitations");

            migrationBuilder.DropIndex(
                name: "IX_AppCommits_Sha",
                table: "AppCommits");

            migrationBuilder.CreateIndex(
                name: "IX_AppWorkspaces_Slug",
                table: "AppWorkspaces",
                column: "Slug",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_AppWorkItemLinks_SourceWorkItemId_TargetWorkItemId_Type",
                table: "AppWorkItemLinks",
                columns: new[] { "SourceWorkItemId", "TargetWorkItemId", "Type" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_AppWatchers_EntityType_EntityId_UserId",
                table: "AppWatchers",
                columns: new[] { "EntityType", "EntityId", "UserId" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_AppStandups_ProjectId_UserId_Date",
                table: "AppStandups",
                columns: new[] { "ProjectId", "UserId", "Date" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_AppResourceMembers_ResourceType_ResourceId_UserId_ScopeRole",
                table: "AppResourceMembers",
                columns: new[] { "ResourceType", "ResourceId", "UserId", "ScopeRole" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_AppProjects_WorkspaceId_Key",
                table: "AppProjects",
                columns: new[] { "WorkspaceId", "Key" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_AppProjectMemberships_ProjectId_UserId",
                table: "AppProjectMemberships",
                columns: new[] { "ProjectId", "UserId" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_AppMemberProfiles_UserId",
                table: "AppMemberProfiles",
                column: "UserId",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_AppInvitations_Token",
                table: "AppInvitations",
                column: "Token",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_AppCommits_Sha",
                table: "AppCommits",
                column: "Sha",
                unique: true,
                filter: "[IsDeleted] = 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AppWorkspaces_Slug",
                table: "AppWorkspaces");

            migrationBuilder.DropIndex(
                name: "IX_AppWorkItemLinks_SourceWorkItemId_TargetWorkItemId_Type",
                table: "AppWorkItemLinks");

            migrationBuilder.DropIndex(
                name: "IX_AppWatchers_EntityType_EntityId_UserId",
                table: "AppWatchers");

            migrationBuilder.DropIndex(
                name: "IX_AppStandups_ProjectId_UserId_Date",
                table: "AppStandups");

            migrationBuilder.DropIndex(
                name: "IX_AppResourceMembers_ResourceType_ResourceId_UserId_ScopeRole",
                table: "AppResourceMembers");

            migrationBuilder.DropIndex(
                name: "IX_AppProjects_WorkspaceId_Key",
                table: "AppProjects");

            migrationBuilder.DropIndex(
                name: "IX_AppProjectMemberships_ProjectId_UserId",
                table: "AppProjectMemberships");

            migrationBuilder.DropIndex(
                name: "IX_AppMemberProfiles_UserId",
                table: "AppMemberProfiles");

            migrationBuilder.DropIndex(
                name: "IX_AppInvitations_Token",
                table: "AppInvitations");

            migrationBuilder.DropIndex(
                name: "IX_AppCommits_Sha",
                table: "AppCommits");

            migrationBuilder.CreateIndex(
                name: "IX_AppWorkspaces_Slug",
                table: "AppWorkspaces",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppWorkItemLinks_SourceWorkItemId_TargetWorkItemId_Type",
                table: "AppWorkItemLinks",
                columns: new[] { "SourceWorkItemId", "TargetWorkItemId", "Type" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppWatchers_EntityType_EntityId_UserId",
                table: "AppWatchers",
                columns: new[] { "EntityType", "EntityId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppStandups_ProjectId_UserId_Date",
                table: "AppStandups",
                columns: new[] { "ProjectId", "UserId", "Date" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppResourceMembers_ResourceType_ResourceId_UserId_ScopeRole",
                table: "AppResourceMembers",
                columns: new[] { "ResourceType", "ResourceId", "UserId", "ScopeRole" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppProjects_WorkspaceId_Key",
                table: "AppProjects",
                columns: new[] { "WorkspaceId", "Key" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppProjectMemberships_ProjectId_UserId",
                table: "AppProjectMemberships",
                columns: new[] { "ProjectId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppMemberProfiles_UserId",
                table: "AppMemberProfiles",
                column: "UserId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppInvitations_Token",
                table: "AppInvitations",
                column: "Token",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppCommits_Sha",
                table: "AppCommits",
                column: "Sha",
                unique: true);
        }
    }
}
