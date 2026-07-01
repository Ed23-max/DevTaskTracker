using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DevTracker.Migrations
{
    /// <inheritdoc />
    public partial class Remove_Company : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppCompanies");

            migrationBuilder.DropIndex(
                name: "IX_AppProjects_CompanyId",
                table: "AppProjects");

            migrationBuilder.DropIndex(
                name: "IX_AppProjects_CompanyId_Key",
                table: "AppProjects");

            migrationBuilder.DropColumn(
                name: "CompanyId",
                table: "AppProjects");

            migrationBuilder.CreateIndex(
                name: "IX_AppProjects_WorkspaceId_Key",
                table: "AppProjects",
                columns: new[] { "WorkspaceId", "Key" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AppProjects_WorkspaceId_Key",
                table: "AppProjects");

            migrationBuilder.AddColumn<Guid>(
                name: "CompanyId",
                table: "AppProjects",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateTable(
                name: "AppCompanies",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompletedDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    DeleterId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    DeletionTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Description = table.Column<string>(type: "nvarchar(max)", maxLength: 20000, nullable: true),
                    DueDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    ExtraProperties = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Industry = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    OwnerId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Status = table.Column<byte>(type: "tinyint", nullable: false),
                    TenantId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    WorkspaceId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppCompanies", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AppProjects_CompanyId",
                table: "AppProjects",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_AppProjects_CompanyId_Key",
                table: "AppProjects",
                columns: new[] { "CompanyId", "Key" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppCompanies_OwnerId",
                table: "AppCompanies",
                column: "OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_AppCompanies_Status",
                table: "AppCompanies",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_AppCompanies_WorkspaceId",
                table: "AppCompanies",
                column: "WorkspaceId");
        }
    }
}
