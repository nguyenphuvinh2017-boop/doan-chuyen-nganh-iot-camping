using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DoAn_IoT.Backend.Models
{
    [Table("ChiTietDonThue")]
    public class ChiTietDonThue
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        public string MaDon { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string MaThietBi { get; set; } = string.Empty;

        public int SoLuong { get; set; }

        [Column(TypeName = "decimal(18, 2)")]
        public decimal DonGiaThue { get; set; }

        [Column(TypeName = "decimal(18, 2)")]
        public decimal TienCoc { get; set; }

        [ForeignKey(nameof(MaDon))]
        public DonThue? DonThue { get; set; }

        [ForeignKey(nameof(MaThietBi))]
        public ThietBi? ThietBi { get; set; }
    }
}
