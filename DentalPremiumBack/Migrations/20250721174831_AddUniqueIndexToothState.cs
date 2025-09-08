using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DentalPremiumBack.Migrations
{
    /// <inheritdoc />
    public partial class AddUniqueIndexToothState : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ToothStates_ToothMasters_FdiNumber",
                table: "ToothStates");

            migrationBuilder.AlterColumn<string>(
                name: "Status",
                table: "ToothStates",
                type: "varchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddForeignKey(
                name: "FK_ToothStates_ToothMasters_FdiNumber",
                table: "ToothStates",
                column: "FdiNumber",
                principalTable: "ToothMasters",
                principalColumn: "FdiNumber",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ToothStates_ToothMasters_FdiNumber",
                table: "ToothStates");

            migrationBuilder.AlterColumn<string>(
                name: "Status",
                table: "ToothStates",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(50)",
                oldMaxLength: 50)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddForeignKey(
                name: "FK_ToothStates_ToothMasters_FdiNumber",
                table: "ToothStates",
                column: "FdiNumber",
                principalTable: "ToothMasters",
                principalColumn: "FdiNumber",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
