using System.ComponentModel.DataAnnotations;

namespace DoAn_IoT.Backend.Models
{
    public class TaoDonThueDto
    {
        [Required(ErrorMessage = "Họ tên khách hàng không được để trống")]
        public string HoTenKhachHang { get; set; } = string.Empty;

        [Required(ErrorMessage = "Số điện thoại không được để trống")]
        public string SoDienThoai { get; set; } = string.Empty;

        public string? Email { get; set; }

        public DateTime NgayBatDau { get; set; }

        public DateTime NgayKetThuc { get; set; }

        public string? PhuongThucThanhToan { get; set; } = "VNPAY"; // "VNPAY" | "TAI_QUAY"

        public List<MonThueDto> DanhSachMon { get; set; } = new();
    }

    public class MonThueDto
    {
        public string MaThietBi { get; set; } = string.Empty;
        public int SoLuong { get; set; }
    }

    public class CapNhatTrangThaiDonDto
    {
        [Required]
        public string TrangThai { get; set; } = string.Empty;
        public string? GhiChu { get; set; }
    }
}
