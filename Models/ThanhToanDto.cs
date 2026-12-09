namespace DoAn_IoT.Backend.Models
{
    public class TaoUrlVnPayDto
    {
        public string MaDon { get; set; } = string.Empty;
        public decimal SoTien { get; set; }
        public string NoiDung { get; set; } = string.Empty;
        public string ReturnUrl { get; set; } = string.Empty;
    }

    public class KetQuaVnPayDto
    {
        public bool ThanhCong { get; set; }
        public string MaDon { get; set; } = string.Empty;
        public string MaGiaoDichVnpay { get; set; } = string.Empty;
        public decimal SoTien { get; set; }
        public string ThongBao { get; set; } = string.Empty;
        public string MaPhanHoi { get; set; } = string.Empty;
    }

    public class TinhPhiGhnDto
    {
        public string DiaChiNhan { get; set; } = string.Empty;
        public string KhuVuc { get; set; } = "HO_TRI_AN"; // HO_TRI_AN, NUI_BA_DEN, MA_DA, TAI_NHA
        public int TongTrongLuongGram { get; set; } = 3000;
    }

    public class MoPhongVnPayDto
    {
        public string MaDon { get; set; } = string.Empty;
        public decimal SoTien { get; set; }
        public string NganHang { get; set; } = "NCB";
        public string SoThe { get; set; } = "9704198526191432198";
        public string TenChuThe { get; set; } = "NGUYEN VAN A";
        public string NgayPhatHanh { get; set; } = "07/15";
        public string Otp { get; set; } = "123456";
    }

    public class KetQuaGhnDto
    {
        public decimal PhiVanChuyen { get; set; }
        public string DonViVanChuyen { get; set; } = "Giao Hàng Nhanh (GHN Express - Sandbox)";
        public string ThoiGianGiaoDuKien { get; set; } = string.Empty;
        public string MaVanDonGhn { get; set; } = string.Empty;
    }
}
