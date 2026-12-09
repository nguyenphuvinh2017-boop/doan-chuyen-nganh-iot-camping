using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DoAn_IoT.Backend.Models
{
    [Table("DonThue")]
    public class DonThue
    {
        [Key]
        [StringLength(50)]
        public string MaDon { get; set; } = string.Empty;

        public int NguoiDungId { get; set; }

        public DateTime NgayBatDau { get; set; }

        public DateTime NgayKetThuc { get; set; }

        [Column(TypeName = "decimal(18, 2)")]
        public decimal TongTienThue { get; set; }

        [Column(TypeName = "decimal(18, 2)")]
        public decimal TongTienCoc { get; set; }

        [StringLength(50)]
        public string TrangThai { get; set; } = "ChoXacNhan"; // "ChoXacNhan", "DangThue", "DaNghiemThu", "DaHoanCoc", "DaHuy"

        public DateTime NgayTao { get; set; } = DateTime.UtcNow;

        [ForeignKey(nameof(NguoiDungId))]
        public NguoiDung? KhachHang { get; set; }

        public ICollection<ChiTietDonThue> ChiTietDonThues { get; set; } = new List<ChiTietDonThue>();
    }
}
