using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DevTracker.Migrations
{
    /// <inheritdoc />
    public partial class Phase2_Features : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "LastDeployedAt",
                table: "AppProjects",
                type: "datetime2",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "AppCommits",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Sha = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Message = table.Column<string>(type: "nvarchar(max)", maxLength: 20000, nullable: false),
                    AuthorName = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    AuthorEmail = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: true),
                    Repository = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: true),
                    Branch = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: true),
                    CommittedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    WorkItemId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ExtraProperties = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeleterId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    DeletionTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    TenantId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    OwnerId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppCommits", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AppProcessTemplates",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    SourceProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ExtraProperties = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeleterId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    DeletionTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    TenantId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", maxLength: 20000, nullable: true),
                    OwnerId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppProcessTemplates", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AppReferenceLinks",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    EntityType = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    EntityId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Url = table.Column<string>(type: "nvarchar(2048)", maxLength: 2048, nullable: false),
                    ExtraProperties = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeleterId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    DeletionTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    TenantId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    OwnerId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppReferenceLinks", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AppWalkthroughs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    BuilderId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ProcessId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Cadence = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    NextSessionAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DurationMinutes = table.Column<int>(type: "int", nullable: false),
                    ExtraProperties = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeleterId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    DeletionTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    TenantId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    OwnerId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppWalkthroughs", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AppProcessTemplateItems",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TemplateId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ParentItemId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    Type = table.Column<byte>(type: "tinyint", nullable: false),
                    Order = table.Column<int>(type: "int", nullable: false),
                    StoryPoints = table.Column<decimal>(type: "decimal(9,2)", nullable: true),
                    EstimateMinutes = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppProcessTemplateItems", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AppProcessTemplateItems_AppProcessTemplates_TemplateId",
                        column: x => x.TemplateId,
                        principalTable: "AppProcessTemplates",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AppWalkthroughNotes",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    WalkthroughId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    SessionDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(max)", maxLength: 20000, nullable: false),
                    Outcome = table.Column<string>(type: "nvarchar(max)", maxLength: 20000, nullable: true),
                    AuthorId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppWalkthroughNotes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AppWalkthroughNotes_AppWalkthroughs_WalkthroughId",
                        column: x => x.WalkthroughId,
                        principalTable: "AppWalkthroughs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AppCommits_AuthorEmail",
                table: "AppCommits",
                column: "AuthorEmail");

            migrationBuilder.CreateIndex(
                name: "IX_AppCommits_CommittedAt",
                table: "AppCommits",
                column: "CommittedAt");

            migrationBuilder.CreateIndex(
                name: "IX_AppCommits_ProjectId",
                table: "AppCommits",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_AppCommits_Sha",
                table: "AppCommits",
                column: "Sha",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppCommits_WorkItemId",
                table: "AppCommits",
                column: "WorkItemId");

            migrationBuilder.CreateIndex(
                name: "IX_AppProcessTemplateItems_ParentItemId",
                table: "AppProcessTemplateItems",
                column: "ParentItemId");

            migrationBuilder.CreateIndex(
                name: "IX_AppProcessTemplateItems_TemplateId",
                table: "AppProcessTemplateItems",
                column: "TemplateId");

            migrationBuilder.CreateIndex(
                name: "IX_AppProcessTemplates_OwnerId",
                table: "AppProcessTemplates",
                column: "OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_AppProcessTemplates_SourceProjectId",
                table: "AppProcessTemplates",
                column: "SourceProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_AppReferenceLinks_EntityType_EntityId",
                table: "AppReferenceLinks",
                columns: new[] { "EntityType", "EntityId" });

            migrationBuilder.CreateIndex(
                name: "IX_AppWalkthroughNotes_WalkthroughId",
                table: "AppWalkthroughNotes",
                column: "WalkthroughId");

            migrationBuilder.CreateIndex(
                name: "IX_AppWalkthroughs_BuilderId",
                table: "AppWalkthroughs",
                column: "BuilderId");

            migrationBuilder.CreateIndex(
                name: "IX_AppWalkthroughs_ProjectId",
                table: "AppWalkthroughs",
                column: "ProjectId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppCommits");

            migrationBuilder.DropTable(
                name: "AppProcessTemplateItems");

            migrationBuilder.DropTable(
                name: "AppReferenceLinks");

            migrationBuilder.DropTable(
                name: "AppWalkthroughNotes");

            migrationBuilder.DropTable(
                name: "AppProcessTemplates");

            migrationBuilder.DropTable(
                name: "AppWalkthroughs");

            migrationBuilder.DropColumn(
                name: "LastDeployedAt",
                table: "AppProjects");
        }
    }
}
