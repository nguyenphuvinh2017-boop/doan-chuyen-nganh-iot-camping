using Microsoft.AspNetCore.Mvc;
using DoAn_IoT.Backend.Models;

namespace DoAn_IoT.Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class GiaoHangController : ControllerBase
    {
        // POST: api/giaohang/tinh-phi
        [HttpPost("tinh-phi")]
        public IActionResult TinhPhiVanChuyen([FromBody] TinhPhiGhnDto dto)
        {
            decimal phiCoBan = 35000;
            string thoiGian = "Trong ngày (2 - 4 giờ)";

            switch (dto.KhuVuc)
            {
                case "HO_TRI_AN":
                    phiCoBan = 30000;
                    thoiGian = "Giao hỏa tốc 2 giờ đến bãi trại Hồ Trị An";
                    break;
                case "MA_DA":
                    phiCoBan = 45000;
                    thoiGian = "Giao trong ngày (3 - 5 giờ đến bìa rừng Mã Đà)";
                    break;
                case "NUI_BA_DEN":
                    phiCoBan = 60000;
                    thoiGian = "Giao trong ngày (chân núi Bà Đen)";
                    break;
                case "TAI_TRAM":
                    return Ok(new KetQuaGhnDto
                    {
                        PhiVanChuyen = 0,
                        DonViVanChuyen = "Nhận trực tiếp tại Trạm dã ngoại (Khu 1)",
                        ThoiGianGiaoDuKien = "Nhận ngay khi check-in",
                        MaVanDonGhn = "TAI_TRAM"
                    });
                default:
                    phiCoBan = 40000;
                    break;
            }

            int vuotKhoiLuong = Math.Max(0, dto.TongTrongLuongGram - 3000);
            decimal phuPhiKg = Math.Ceiling((decimal)vuotKhoiLuong / 1000) * 5000;
            decimal tongPhi = phiCoBan + phuPhiKg;

            var random = new Random();
            string maVanDon = $"GHN{DateTime.UtcNow:yyyyMMdd}{random.Next(1000, 9999)}";

            return Ok(new KetQuaGhnDto
            {
                PhiVanChuyen = tongPhi,
                DonViVanChuyen = "Giao Hàng Nhanh (GHN Express - Sandbox)",
                ThoiGianGiaoDuKien = thoiGian,
                MaVanDonGhn = maVanDon
            });
        }
    }
}
