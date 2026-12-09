using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace DoAn_IoT.Backend.Models
{
    [Table("TramIoT")]
    public class TramIoT
    {
        [Key]
        [StringLength(50)]
        public string MaTram { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string TenTram { get; set; } = string.Empty;

        [StringLength(255)]
        public string ViTri { get; set; } = string.Empty;

        public DateTime NgayTao { get; set; } = DateTime.UtcNow;

        [JsonIgnore]
        public ICollection<NhatKyCamBien> DanhSachNhatKy { get; set; } = new List<NhatKyCamBien>();
    }
}
