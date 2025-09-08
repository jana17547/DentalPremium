using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DentalPremiumBack.Migrations
{
    /// <inheritdoc />
    public partial class AddToothImagePaths : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
           

            migrationBuilder.AddColumn<string>(
                name: "CrownImagePath",
                table: "Teeth",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "RootImagePath",
                table: "Teeth",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "CardNumber",
                table: "Patients",
                type: "varchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(50)",
                oldMaxLength: 50,
                oldDefaultValueSql: "RIGHT('00000' + CAST(NEXT VALUE FOR CardNumberSequence AS VARCHAR(5)), 5)")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CrownImagePath",
                table: "Teeth");

            migrationBuilder.DropColumn(
                name: "RootImagePath",
                table: "Teeth");

           

            migrationBuilder.AlterColumn<string>(
                name: "CardNumber",
                table: "Patients",
                type: "varchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValueSql: "RIGHT('00000' + CAST(NEXT VALUE FOR CardNumberSequence AS VARCHAR(5)), 5)",
                oldClrType: typeof(string),
                oldType: "varchar(50)",
                oldMaxLength: 50)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");
        }
    }
}
