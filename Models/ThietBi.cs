using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DoAn_IoT.Backend.Models
{
    [Table("ThietBi")]
    public class ThietBi
    {
        [Key]
        [StringLength(50)]
        public string MaThietBi { get; set; } = string.Empty;

        [Required]
        [StringLength(150)]
        public string TenThietBi { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string MaDanhMuc { get; set; } = string.Empty;

        [Column(TypeName = "decimal(18, 2)")]
        public decimal DonGiaThueNgay { get; set; }

        [Column(TypeName = "decimal(18, 2)")]
        public decimal TienCoc { get; set; }

        public int SoLuongKho { get; set; }

        [StringLength(100)]
        public string TinhTrang { get; set; } = "Mới 100%";

        [StringLength(500)]
        public string? MoTaKyThuat { get; set; }

        public DateTime NgayTao { get; set; } = DateTime.UtcNow;

        [ForeignKey(nameof(MaDanhMuc))]
        public DanhMuc? DanhMuc { get; set; }
    }
}
