using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DevTracker.Migrations
{
    /// <inheritdoc />
    public partial class Add_WorkItem_AcceptanceCriteria : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AcceptanceCriteria",
                table: "AppWorkItems",
                type: "nvarchar(max)",
                maxLength: 20000,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AcceptanceCriteria",
                table: "AppWorkItems");
        }
    }
}
