using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace DoAn_IoT.Backend.Models
{
    [Table("DanhMuc")]
    public class DanhMuc
    {
        [Key]
        [StringLength(50)]
        public string MaDanhMuc { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string TenDanhMuc { get; set; } = string.Empty;

        [StringLength(255)]
        public string? MoTa { get; set; }

        [JsonIgnore]
        public ICollection<ThietBi> DanhSachThietBi { get; set; } = new List<ThietBi>();
    }
}
