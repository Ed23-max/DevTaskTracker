using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DevTracker.Migrations
{
    /// <inheritdoc />
    public partial class Phase2_WorkItem_Pipeline : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "AgreedAt",
                table: "AppWorkItems",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "AgreedBy",
                table: "AppWorkItems",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "AgreedEstimateMinutes",
                table: "AppWorkItems",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "ClientVisible",
                table: "AppWorkItems",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "DeveloperComplete",
                table: "AppWorkItems",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeveloperCompletedAt",
                table: "AppWorkItems",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "DeveloperCompletedBy",
                table: "AppWorkItems",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "LastPushedAt",
                table: "AppWorkItems",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "PoSignedOff",
                table: "AppWorkItems",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "PoSignedOffAt",
                table: "AppWorkItems",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "PoSignedOffBy",
                table: "AppWorkItems",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ProposedAt",
                table: "AppWorkItems",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ProposedBy",
                table: "AppWorkItems",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ProposedEstimateMinutes",
                table: "AppWorkItems",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "QaVerified",
                table: "AppWorkItems",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "QaVerifiedAt",
                table: "AppWorkItems",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "QaVerifiedBy",
                table: "AppWorkItems",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "AppQaFeedback",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    WorkItemId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    AuthorId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Text = table.Column<string>(type: "nvarchar(max)", maxLength: 10000, nullable: false),
                    Resolved = table.Column<bool>(type: "bit", nullable: false),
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
                    table.PrimaryKey("PK_AppQaFeedback", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AppQaFeedback_AuthorId",
                table: "AppQaFeedback",
                column: "AuthorId");

            migrationBuilder.CreateIndex(
                name: "IX_AppQaFeedback_WorkItemId",
                table: "AppQaFeedback",
                column: "WorkItemId");

            migrationBuilder.CreateIndex(
                name: "IX_AppQaFeedback_WorkItemId_Resolved",
                table: "AppQaFeedback",
                columns: new[] { "WorkItemId", "Resolved" });

            // Remap existing WorkItem.Status values from the old flat ladder
            // (Backlog=0,Todo=1,InProgress=2,Review=3,Testing=4,Done=5,Released=6) to the new
            // delivery pipeline (Assigned=0,Pending=1,InDevelopment=2,ReadyForTesting=3,InQa=4,
            // QaCertified=5,PoReview=6,ReadyForProduction=7,Done=8). Single CASE = atomic, no double-map.
            migrationBuilder.Sql(@"
                UPDATE [AppWorkItems] SET [Status] = CASE [Status]
                    WHEN 0 THEN 1   -- Backlog     -> Pending
                    WHEN 1 THEN 0   -- Todo        -> Assigned
                    WHEN 2 THEN 2   -- InProgress  -> InDevelopment
                    WHEN 3 THEN 6   -- Review      -> PoReview
                    WHEN 4 THEN 4   -- Testing     -> InQa
                    WHEN 5 THEN 8   -- Done        -> Done
                    WHEN 6 THEN 8   -- Released    -> Done
                    ELSE [Status] END;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppQaFeedback");

            migrationBuilder.DropColumn(
                name: "AgreedAt",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "AgreedBy",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "AgreedEstimateMinutes",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "ClientVisible",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "DeveloperComplete",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "DeveloperCompletedAt",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "DeveloperCompletedBy",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "LastPushedAt",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "PoSignedOff",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "PoSignedOffAt",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "PoSignedOffBy",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "ProposedAt",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "ProposedBy",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "ProposedEstimateMinutes",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "QaVerified",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "QaVerifiedAt",
                table: "AppWorkItems");

            migrationBuilder.DropColumn(
                name: "QaVerifiedBy",
                table: "AppWorkItems");
        }
    }
}
