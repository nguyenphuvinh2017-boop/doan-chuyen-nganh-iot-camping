using Microsoft.EntityFrameworkCore;
using DoAn_IoT.Backend.Models;

namespace DoAn_IoT.Backend.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<TramIoT> TramIoTs => Set<TramIoT>();
        public DbSet<NhatKyCamBien> NhatKyCamBiens => Set<NhatKyCamBien>();
        public DbSet<NguoiDung> NguoiDungs => Set<NguoiDung>();
        public DbSet<DanhMuc> DanhMucs => Set<DanhMuc>();
        public DbSet<ThietBi> ThietBis => Set<ThietBi>();
        public DbSet<DonThue> DonThues => Set<DonThue>();
        public DbSet<ChiTietDonThue> ChiTietDonThues => Set<ChiTietDonThue>();
        public DbSet<BienBanBanGiao> BienBanBanGiaos => Set<BienBanBanGiao>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<TramIoT>(entity =>
            {
                entity.HasKey(e => e.MaTram);
                entity.Property(e => e.MaTram).HasMaxLength(50);
                entity.Property(e => e.TenTram).IsRequired().HasMaxLength(100);
                entity.Property(e => e.ViTri).HasMaxLength(255);

                entity.HasData(
                    new TramIoT
                    {
                        MaTram = "campsite1",
                        TenTram = "Trạm Bãi Cắm Trại Khu 1",
                        ViTri = "Khu cắm trại hồ Trị An, Đồng Nai",
                        NgayTao = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                    }
                );
            });

            modelBuilder.Entity<NhatKyCamBien>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.NhietDo).HasPrecision(5, 2);
                entity.Property(e => e.DoAm).HasPrecision(5, 2);

                entity.HasOne(e => e.TramIoT)
                      .WithMany(s => s.DanhSachNhatKy)
                      .HasForeignKey(e => e.MaTram)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<NguoiDung>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.Email).IsUnique();
            });

            modelBuilder.Entity<DanhMuc>(entity =>
            {
                entity.HasKey(e => e.MaDanhMuc);

                entity.HasData(
                    new DanhMuc { MaDanhMuc = "LEU", TenDanhMuc = "Lều cắm trại", MoTa = "Các loại lều 2-6 người chống mưa nắng" },
                    new DanhMuc { MaDanhMuc = "TUI_NGU", TenDanhMuc = "Túi ngủ và đệm hơi", MoTa = "Túi ngủ giữ nhiệt, đệm hơi tự bơm" },
                    new DanhMuc { MaDanhMuc = "BEP", TenDanhMuc = "Bếp ga và nấu nướng", MoTa = "Bếp ga mini, bộ nồi dã ngoại gấp gọn" },
                    new DanhMuc { MaDanhMuc = "DEN", TenDanhMuc = "Đèn chiếu sáng", MoTa = "Đèn bão LED, đèn lều pin sạc" },
                    new DanhMuc { MaDanhMuc = "BAN_GHE", TenDanhMuc = "Bàn ghế dã ngoại", MoTa = "Bàn ghế nhôm xếp gọn du lịch" }
                );
            });

            modelBuilder.Entity<ThietBi>(entity =>
            {
                entity.HasKey(e => e.MaThietBi);
                entity.Property(e => e.DonGiaThueNgay).HasPrecision(18, 2);
                entity.Property(e => e.TienCoc).HasPrecision(18, 2);

                entity.HasOne(e => e.DanhMuc)
                      .WithMany(d => d.DanhSachThietBi)
                      .HasForeignKey(e => e.MaDanhMuc)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasData(
                    new ThietBi
                    {
                        MaThietBi = "TB001",
                        TenThietBi = "Lều cắm trại 4 người Eureka",
                        MaDanhMuc = "LEU",
                        DonGiaThueNgay = 120000m,
                        TienCoc = 500000m,
                        SoLuongKho = 15,
                        TinhTrang = "Mới 95%",
                        MoTaKyThuat = "Vải chống thấm PU3000mm, 2 lớp, khung nhôm",
                        NgayTao = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                    },
                    new ThietBi
                    {
                        MaThietBi = "TB002",
                        TenThietBi = "Túi ngủ dã ngoại Naturehike",
                        MaDanhMuc = "TUI_NGU",
                        DonGiaThueNgay = 40000m,
                        TienCoc = 150000m,
                        SoLuongKho = 30,
                        TinhTrang = "Mới 98%",
                        MoTaKyThuat = "Chịu nhiệt 5-15 độ C, bông nén siêu nhẹ",
                        NgayTao = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                    },
                    new ThietBi
                    {
                        MaThietBi = "TB003",
                        TenThietBi = "Bếp ga dã ngoại mini gấp gọn",
                        MaDanhMuc = "BEP",
                        DonGiaThueNgay = 35000m,
                        TienCoc = 120000m,
                        SoLuongKho = 20,
                        TinhTrang = "Mới 90%",
                        MoTaKyThuat = "Công suất 3500W, có đánh lửa điện tử",
                        NgayTao = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                    },
                    new ThietBi
                    {
                        MaThietBi = "TB004",
                        TenThietBi = "Đèn bão chiếu sáng dã ngoại LED",
                        MaDanhMuc = "DEN",
                        DonGiaThueNgay = 25000m,
                        TienCoc = 80000m,
                        SoLuongKho = 25,
                        TinhTrang = "Mới 100%",
                        MoTaKyThuat = "Pin 5200mAh tích hợp sạc dự phòng, sáng 12h",
                        NgayTao = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                    },
                    new ThietBi
                    {
                        MaThietBi = "TB005",
                        TenThietBi = "Bàn ghế dã ngoại hợp kim nhôm",
                        MaDanhMuc = "BAN_GHE",
                        DonGiaThueNgay = 60000m,
                        TienCoc = 250000m,
                        SoLuongKho = 12,
                        TinhTrang = "Mới 95%",
                        MoTaKyThuat = "Gồm 1 bàn cuộn + 4 ghế xếp gọn du lịch",
                        NgayTao = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                    }
                );
            });

            modelBuilder.Entity<DonThue>(entity =>
            {
                entity.HasKey(e => e.MaDon);
                entity.Property(e => e.TongTienThue).HasPrecision(18, 2);
                entity.Property(e => e.TongTienCoc).HasPrecision(18, 2);

                entity.HasOne(e => e.KhachHang)
                      .WithMany()
                      .HasForeignKey(e => e.NguoiDungId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<ChiTietDonThue>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.DonGiaThue).HasPrecision(18, 2);
                entity.Property(e => e.TienCoc).HasPrecision(18, 2);

                entity.HasOne(e => e.DonThue)
                      .WithMany(d => d.ChiTietDonThues)
                      .HasForeignKey(e => e.MaDon)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(e => e.ThietBi)
                      .WithMany()
                      .HasForeignKey(e => e.MaThietBi)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<BienBanBanGiao>(entity =>
            {
                entity.HasKey(e => e.MaBienBan);
                entity.Property(e => e.ChiPhiKhauTru).HasPrecision(18, 2);
                entity.Property(e => e.TienCocThucTeHoanTra).HasPrecision(18, 2);

                entity.HasOne(e => e.DonThue)
                      .WithMany()
                      .HasForeignKey(e => e.MaDon)
                      .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
