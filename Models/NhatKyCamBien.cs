using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DoAn_IoT.Backend.Models
{
    [Table("NhatKyCamBien")]
    public class NhatKyCamBien
    {
        [Key]
        public long Id { get; set; }

        [Required]
        [StringLength(50)]
        public string MaTram { get; set; } = string.Empty;

        [Column(TypeName = "decimal(5, 2)")]
        public decimal NhietDo { get; set; }

        [Column(TypeName = "decimal(5, 2)")]
        public decimal DoAm { get; set; }

        public bool CoMua { get; set; }

        public DateTime ThoiGianDo { get; set; } = DateTime.UtcNow;

        // Foreign Key Navigation
        [ForeignKey(nameof(MaTram))]
        public TramIoT? TramIoT { get; set; }
    }
}
