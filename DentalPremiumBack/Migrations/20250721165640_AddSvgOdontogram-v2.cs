using System;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace DentalPremiumBack.Migrations
{
    /// <inheritdoc />
    public partial class AddSvgOdontogramv2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ToothMasters",
                columns: table => new
                {
                    FdiNumber = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    SvgId = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ToothMasters", x => x.FdiNumber);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "ToothStates",
                columns: table => new
                {
                    StateId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    DentalRecordId = table.Column<int>(type: "int", nullable: false),
                    FdiNumber = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Notes = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ToothStates", x => x.StateId);
                    table.ForeignKey(
                        name: "FK_ToothStates_DentalRecords_DentalRecordId",
                        column: x => x.DentalRecordId,
                        principalTable: "DentalRecords",
                        principalColumn: "DentalRecordId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ToothStates_ToothMasters_FdiNumber",
                        column: x => x.FdiNumber,
                        principalTable: "ToothMasters",
                        principalColumn: "FdiNumber",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "ToothSketches",
                columns: table => new
                {
                    SketchId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    StateId = table.Column<int>(type: "int", nullable: false),
                    SvgPath = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Color = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    WhenAdded = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    User = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ToothSketches", x => x.SketchId);
                    table.ForeignKey(
                        name: "FK_ToothSketches_ToothStates_StateId",
                        column: x => x.StateId,
                        principalTable: "ToothStates",
                        principalColumn: "StateId",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.InsertData(
                table: "ToothMasters",
                columns: new[] { "FdiNumber", "SvgId" },
                values: new object[,]
                {
                    { 11, "t11" },
                    { 12, "t12" },
                    { 13, "t13" },
                    { 14, "t14" },
                    { 15, "t15" },
                    { 16, "t16" },
                    { 17, "t17" },
                    { 18, "t18" },
                    { 21, "t21" },
                    { 22, "t22" },
                    { 23, "t23" },
                    { 24, "t24" },
                    { 25, "t25" },
                    { 26, "t26" },
                    { 27, "t27" },
                    { 28, "t28" },
                    { 31, "t31" },
                    { 32, "t32" },
                    { 33, "t33" },
                    { 34, "t34" },
                    { 35, "t35" },
                    { 36, "t36" },
                    { 37, "t37" },
                    { 38, "t38" },
                    { 41, "t41" },
                    { 42, "t42" },
                    { 43, "t43" },
                    { 44, "t44" },
                    { 45, "t45" },
                    { 46, "t46" },
                    { 47, "t47" },
                    { 48, "t48" }
                });

                migrationBuilder.Sql(@"
                    INSERT INTO ToothStates (DentalRecordId, FdiNumber, Status, Notes)
                    SELECT dr.DentalRecordId, tm.FdiNumber, 'Healthy', NULL
                    FROM DentalRecords dr
                    CROSS JOIN ToothMasters tm
                    WHERE NOT EXISTS (
                        SELECT 1 FROM ToothStates ts
                        WHERE ts.DentalRecordId = dr.DentalRecordId
                        AND ts.FdiNumber      = tm.FdiNumber
                    );
                ");

            migrationBuilder.CreateIndex(
                name: "IX_ToothSketches_StateId",
                table: "ToothSketches",
                column: "StateId");

            migrationBuilder.CreateIndex(
                name: "IX_ToothStates_DentalRecordId_FdiNumber",
                table: "ToothStates",
                columns: new[] { "DentalRecordId", "FdiNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ToothStates_FdiNumber",
                table: "ToothStates",
                column: "FdiNumber");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ToothSketches");

            migrationBuilder.DropTable(
                name: "ToothStates");

            migrationBuilder.DropTable(
                name: "ToothMasters");
        }
    }
}
