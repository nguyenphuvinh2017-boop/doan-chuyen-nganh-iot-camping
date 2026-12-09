using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DoAn_IoT.Backend.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "TramIoT",
                columns: table => new
                {
                    MaTram = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    TenTram = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    ViTri = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    NgayTao = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TramIoT", x => x.MaTram);
                });

            migrationBuilder.CreateTable(
                name: "NhatKyCamBien",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MaTram = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    NhietDo = table.Column<decimal>(type: "decimal(5,2)", precision: 5, scale: 2, nullable: false),
                    DoAm = table.Column<decimal>(type: "decimal(5,2)", precision: 5, scale: 2, nullable: false),
                    CoMua = table.Column<bool>(type: "bit", nullable: false),
                    ThoiGianDo = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_NhatKyCamBien", x => x.Id);
                    table.ForeignKey(
                        name: "FK_NhatKyCamBien_TramIoT_MaTram",
                        column: x => x.MaTram,
                        principalTable: "TramIoT",
                        principalColumn: "MaTram",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "TramIoT",
                columns: new[] { "MaTram", "NgayTao", "TenTram", "ViTri" },
                values: new object[] { "TRAM_01", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Trạm Bãi Cắm Trại Khu A", "Khu cắm trại hồ Trị An, Đồng Nai" });

            migrationBuilder.CreateIndex(
                name: "IX_NhatKyCamBien_MaTram_ThoiGianDo",
                table: "NhatKyCamBien",
                columns: new[] { "MaTram", "ThoiGianDo" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "NhatKyCamBien");

            migrationBuilder.DropTable(
                name: "TramIoT");
        }
    }
}
