using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace DoAn_IoT.Backend.Migrations
{
    /// <inheritdoc />
    public partial class BoSungBangTuan5 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_NhatKyCamBien_MaTram_ThoiGianDo",
                table: "NhatKyCamBien");

            migrationBuilder.DeleteData(
                table: "TramIoT",
                keyColumn: "MaTram",
                keyValue: "TRAM_01");

            migrationBuilder.CreateTable(
                name: "DanhMuc",
                columns: table => new
                {
                    MaDanhMuc = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    TenDanhMuc = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    MoTa = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DanhMuc", x => x.MaDanhMuc);
                });

            migrationBuilder.CreateTable(
                name: "NguoiDung",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    HoTen = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    SoDienThoai = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    MatKhauHash = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    VaiTro = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    NgayTao = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_NguoiDung", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ThietBi",
                columns: table => new
                {
                    MaThietBi = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    TenThietBi = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    MaDanhMuc = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    DonGiaThueNgay = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    TienCoc = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    SoLuongKho = table.Column<int>(type: "int", nullable: false),
                    TinhTrang = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    MoTaKyThuat = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    NgayTao = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ThietBi", x => x.MaThietBi);
                    table.ForeignKey(
                        name: "FK_ThietBi_DanhMuc_MaDanhMuc",
                        column: x => x.MaDanhMuc,
                        principalTable: "DanhMuc",
                        principalColumn: "MaDanhMuc",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "DonThue",
                columns: table => new
                {
                    MaDon = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    NguoiDungId = table.Column<int>(type: "int", nullable: false),
                    NgayBatDau = table.Column<DateTime>(type: "datetime2", nullable: false),
                    NgayKetThuc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    TongTienThue = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    TongTienCoc = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    TrangThai = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    NgayTao = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DonThue", x => x.MaDon);
                    table.ForeignKey(
                        name: "FK_DonThue_NguoiDung_NguoiDungId",
                        column: x => x.NguoiDungId,
                        principalTable: "NguoiDung",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "BienBanBanGiao",
                columns: table => new
                {
                    MaBienBan = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    MaDon = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    TenNhanVienKiemKe = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    TenKhachHang = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    SoDienThoai = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    ThoiGianGiao = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ThoiGianNhanLai = table.Column<DateTime>(type: "datetime2", nullable: true),
                    HienTrangKhiGiao = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    HienTrangKhiNhan = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    ChiPhiKhauTru = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    TienCocThucTeHoanTra = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    PhuongThucHoanTra = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    NgayTao = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BienBanBanGiao", x => x.MaBienBan);
                    table.ForeignKey(
                        name: "FK_BienBanBanGiao_DonThue_MaDon",
                        column: x => x.MaDon,
                        principalTable: "DonThue",
                        principalColumn: "MaDon",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "ChiTietDonThue",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MaDon = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    MaThietBi = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    SoLuong = table.Column<int>(type: "int", nullable: false),
                    DonGiaThue = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    TienCoc = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChiTietDonThue", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ChiTietDonThue_DonThue_MaDon",
                        column: x => x.MaDon,
                        principalTable: "DonThue",
                        principalColumn: "MaDon",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ChiTietDonThue_ThietBi_MaThietBi",
                        column: x => x.MaThietBi,
                        principalTable: "ThietBi",
                        principalColumn: "MaThietBi",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "DanhMuc",
                columns: new[] { "MaDanhMuc", "MoTa", "TenDanhMuc" },
                values: new object[,]
                {
                    { "BAN_GHE", "Bàn ghế nhôm xếp gọn du lịch", "Bàn ghế dã ngoại" },
                    { "BEP", "Bếp ga mini, bộ nồi dã ngoại gấp gọn", "Bếp ga & Nấu nướng" },
                    { "DEN", "Đèn bão LED, đèn lều pin sạc", "Đèn chiếu sáng" },
                    { "LEU", "Các loại lều 2-6 người chống mưa nắng", "Lều cắm trại" },
                    { "TUI_NGU", "Túi ngủ giữ nhiệt, đệm hơi tự bơm", "Túi ngủ & Đệm hơi" }
                });

            migrationBuilder.InsertData(
                table: "TramIoT",
                columns: new[] { "MaTram", "NgayTao", "TenTram", "ViTri" },
                values: new object[] { "campsite1", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Trạm Bãi Cắm Trại Khu 1", "Khu cắm trại hồ Trị An, Đồng Nai" });

            migrationBuilder.InsertData(
                table: "ThietBi",
                columns: new[] { "MaThietBi", "DonGiaThueNgay", "MaDanhMuc", "MoTaKyThuat", "NgayTao", "SoLuongKho", "TenThietBi", "TienCoc", "TinhTrang" },
                values: new object[,]
                {
                    { "TB001", 120000m, "LEU", "Vải chống thấm PU3000mm, 2 lớp, khung nhôm", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), 15, "Lều cắm trại 4 người Eureka", 500000m, "Mới 95%" },
                    { "TB002", 40000m, "TUI_NGU", "Chịu nhiệt 5-15 độ C, bông nén siêu nhẹ", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), 30, "Túi ngủ dã ngoại Naturehike", 150000m, "Mới 98%" },
                    { "TB003", 35000m, "BEP", "Công suất 3500W, có đánh lửa điện tử", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), 20, "Bếp ga dã ngoại mini gấp gọn", 120000m, "Mới 90%" },
                    { "TB004", 25000m, "DEN", "Pin 5200mAh tích hợp sạc dự phòng, sáng 12h", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), 25, "Đèn bão chiếu sáng dã ngoại LED", 80000m, "Mới 100%" },
                    { "TB005", 60000m, "BAN_GHE", "Gồm 1 bàn cuộn + 4 ghế xếp gọn du lịch", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), 12, "Bàn ghế dã ngoại hợp kim nhôm", 250000m, "Mới 95%" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_NhatKyCamBien_MaTram",
                table: "NhatKyCamBien",
                column: "MaTram");

            migrationBuilder.CreateIndex(
                name: "IX_BienBanBanGiao_MaDon",
                table: "BienBanBanGiao",
                column: "MaDon");

            migrationBuilder.CreateIndex(
                name: "IX_ChiTietDonThue_MaDon",
                table: "ChiTietDonThue",
                column: "MaDon");

            migrationBuilder.CreateIndex(
                name: "IX_ChiTietDonThue_MaThietBi",
                table: "ChiTietDonThue",
                column: "MaThietBi");

            migrationBuilder.CreateIndex(
                name: "IX_DonThue_NguoiDungId",
                table: "DonThue",
                column: "NguoiDungId");

            migrationBuilder.CreateIndex(
                name: "IX_NguoiDung_Email",
                table: "NguoiDung",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ThietBi_MaDanhMuc",
                table: "ThietBi",
                column: "MaDanhMuc");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "BienBanBanGiao");

            migrationBuilder.DropTable(
                name: "ChiTietDonThue");

            migrationBuilder.DropTable(
                name: "DonThue");

            migrationBuilder.DropTable(
                name: "ThietBi");

            migrationBuilder.DropTable(
                name: "NguoiDung");

            migrationBuilder.DropTable(
                name: "DanhMuc");

            migrationBuilder.DropIndex(
                name: "IX_NhatKyCamBien_MaTram",
                table: "NhatKyCamBien");

            migrationBuilder.DeleteData(
                table: "TramIoT",
                keyColumn: "MaTram",
                keyValue: "campsite1");

            migrationBuilder.InsertData(
                table: "TramIoT",
                columns: new[] { "MaTram", "NgayTao", "TenTram", "ViTri" },
                values: new object[] { "TRAM_01", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Trạm Bãi Cắm Trại Khu A", "Khu cắm trại hồ Trị An, Đồng Nai" });

            migrationBuilder.CreateIndex(
                name: "IX_NhatKyCamBien_MaTram_ThoiGianDo",
                table: "NhatKyCamBien",
                columns: new[] { "MaTram", "ThoiGianDo" });
        }
    }
}
