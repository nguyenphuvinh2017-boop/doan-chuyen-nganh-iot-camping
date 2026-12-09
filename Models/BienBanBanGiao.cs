using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DoAn_IoT.Backend.Models
{
    [Table("BienBanBanGiao")]
    public class BienBanBanGiao
    {
        [Key]
        [StringLength(50)]
        public string MaBienBan { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string MaDon { get; set; } = string.Empty;

        [StringLength(100)]
        public string TenNhanVienKiemKe { get; set; } = string.Empty;

        [StringLength(100)]
        public string TenKhachHang { get; set; } = string.Empty;

        [StringLength(20)]
        public string SoDienThoai { get; set; } = string.Empty;

        public DateTime ThoiGianGiao { get; set; } = DateTime.UtcNow;

        public DateTime? ThoiGianNhanLai { get; set; }

        [StringLength(500)]
        public string HienTrangKhiGiao { get; set; } = "Đầy đủ phụ kiện, hoạt động bình thường";

        [StringLength(500)]
        public string HienTrangKhiNhan { get; set; } = "Toàn bộ thiết bị đầy đủ, không hư rách";

        [Column(TypeName = "decimal(18, 2)")]
        public decimal ChiPhiKhauTru { get; set; } = 0;

        [Column(TypeName = "decimal(18, 2)")]
        public decimal TienCocThucTeHoanTra { get; set; }

        [StringLength(100)]
        public string PhuongThucHoanTra { get; set; } = "Chuyển khoản hoàn tiền qua VNPAY";

        public DateTime NgayTao { get; set; } = DateTime.UtcNow;

        [ForeignKey(nameof(MaDon))]
        public DonThue? DonThue { get; set; }
    }
}
