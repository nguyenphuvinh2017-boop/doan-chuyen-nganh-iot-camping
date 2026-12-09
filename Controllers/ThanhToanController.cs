using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DoAn_IoT.Backend.Data;
using DoAn_IoT.Backend.Models;
using DoAn_IoT.Backend.Services;

namespace DoAn_IoT.Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ThanhToanController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _config;

        private readonly string _vnpTmnCode = "8NTQM2GN";
        private readonly string _vnpHashSecret = "WGPZFRNWHQRZMMHSVUKDLPLUTSOAWVEA";
        private readonly string _vnpUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

        public ThanhToanController(ApplicationDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        // POST: api/thanhtoan/vnpay-tao-url
        [HttpPost("vnpay-tao-url")]
        public async Task<IActionResult> TaoUrlThanhToanVnPay([FromBody] TaoUrlVnPayDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.MaDon) || dto.SoTien <= 0)
            {
                return BadRequest(new { ThongBao = "Thông tin đơn thuê hoặc số tiền thanh toán không hợp lệ." });
            }

            var donThue = await _context.DonThues.FirstOrDefaultAsync(x => x.MaDon == dto.MaDon);
            if (donThue == null)
            {
                return NotFound(new { ThongBao = $"Không tìm thấy đơn thuê với mã {dto.MaDon}" });
            }

            var vnpay = new VnPayLibrary();
            var timeNow = DateTime.UtcNow.AddHours(7); // Giờ VN (GMT+7)
            var returnUrl = string.IsNullOrWhiteSpace(dto.ReturnUrl) 
                ? "http://localhost:3000?vnpay=result" 
                : dto.ReturnUrl;

            vnpay.AddRequestData("vnp_Version", "2.1.0");
            vnpay.AddRequestData("vnp_Command", "pay");
            vnpay.AddRequestData("vnp_TmnCode", _vnpTmnCode);
            vnpay.AddRequestData("vnp_Amount", ((long)(dto.SoTien * 100)).ToString()); // VNPAY tính theo đơn vị hào x100
            vnpay.AddRequestData("vnp_CreateDate", timeNow.ToString("yyyyMMddHHmmss"));
            vnpay.AddRequestData("vnp_CurrCode", "VND");
            var clientIp = HttpContext.Connection.RemoteIpAddress?.ToString();
            if (string.IsNullOrEmpty(clientIp) || clientIp == "::1" || clientIp.Contains(':'))
            {
                clientIp = "127.0.0.1";
            }
            vnpay.AddRequestData("vnp_IpAddr", clientIp);
            vnpay.AddRequestData("vnp_Locale", "vn");
            vnpay.AddRequestData("vnp_OrderInfo", string.IsNullOrWhiteSpace(dto.NoiDung) ? $"Thanh toan tien coc don thue {dto.MaDon}" : dto.NoiDung);
            vnpay.AddRequestData("vnp_OrderType", "other");
            vnpay.AddRequestData("vnp_ReturnUrl", returnUrl);
            vnpay.AddRequestData("vnp_TxnRef", $"{dto.MaDon}_{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}");

            var paymentUrl = vnpay.CreateRequestUrl(_vnpUrl, _vnpHashSecret);

            return Ok(new
            {
                MaDon = dto.MaDon,
                SoTien = dto.SoTien,
                PaymentUrl = paymentUrl,
                ThongBao = "Khởi tạo URL VNPAY Sandbox thành công"
            });
        }

        // GET: api/thanhtoan/vnpay-kiem-tra
        [HttpGet("vnpay-kiem-tra")]
        public async Task<IActionResult> KiemTraKetQuaVnPay()
        {
            var vnpay = new VnPayLibrary();
            foreach (var key in Request.Query.Keys)
            {
                var val = Request.Query[key].ToString();
                if (!string.IsNullOrEmpty(key) && key.StartsWith("vnp_"))
                {
                    vnpay.AddResponseData(key, val);
                }
            }

            var txnRef = vnpay.GetResponseData("vnp_TxnRef");
            var vnpResponseCode = vnpay.GetResponseData("vnp_ResponseCode");
            var vnpTransactionNo = vnpay.GetResponseData("vnp_TransactionNo");
            var vnpSecureHash = Request.Query["vnp_SecureHash"].ToString();
            var vnpAmount = vnpay.GetResponseData("vnp_Amount");

            bool checkSignature = vnpay.ValidateSignature(vnpSecureHash, _vnpHashSecret);
            var maDon = txnRef.Contains('_') ? txnRef.Split('_')[0] : txnRef;

            decimal soTien = 0;
            if (long.TryParse(vnpAmount, out var rawAmount))
            {
                soTien = rawAmount / 100;
            }

            if (checkSignature && vnpResponseCode == "00")
            {
                var donThue = await _context.DonThues.FirstOrDefaultAsync(x => x.MaDon == maDon);
                if (donThue != null)
                {
                    donThue.TrangThai = "ChoXacNhan";
                    await _context.SaveChangesAsync();
                }

                return Ok(new KetQuaVnPayDto
                {
                    ThanhCong = true,
                    MaDon = maDon,
                    MaGiaoDichVnpay = vnpTransactionNo,
                    SoTien = soTien,
                    MaPhanHoi = vnpResponseCode,
                    ThongBao = "Thanh toán tiền cọc qua VNPAY Sandbox thành công! Đơn hàng đã sẵn sàng bàn giao."
                });
            }
            else
            {
                return Ok(new KetQuaVnPayDto
                {
                    ThanhCong = false,
                    MaDon = maDon,
                    MaGiaoDichVnpay = vnpTransactionNo,
                    SoTien = soTien,
                    MaPhanHoi = vnpResponseCode,
                    ThongBao = vnpResponseCode == "24" 
                        ? "Khách hàng đã hủy giao dịch trên cổng VNPAY." 
                        : "Giao dịch không thành công hoặc chữ ký không hợp lệ."
                });
            }
        }

        // POST: api/thanhtoan/vnpay-mo-phong
        [HttpPost("vnpay-mo-phong")]
        public async Task<IActionResult> ThanhToanMoPhongVnPay([FromBody] MoPhongVnPayDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.MaDon))
            {
                return BadRequest(new { ThongBao = "Mã đơn không hợp lệ." });
            }

            var donThue = await _context.DonThues.FirstOrDefaultAsync(x => x.MaDon == dto.MaDon);
            if (donThue == null)
            {
                return NotFound(new { ThongBao = $"Không tìm thấy đơn thuê {dto.MaDon}" });
            }

            if (dto.Otp != "123456")
            {
                return BadRequest(new KetQuaVnPayDto
                {
                    ThanhCong = false,
                    MaDon = dto.MaDon,
                    ThongBao = "Mã xác thực OTP không chính xác! (Mã OTP thử nghiệm chuẩn là 123456)"
                });
            }

            donThue.TrangThai = "ChoXacNhan";
            await _context.SaveChangesAsync();

            var random = new Random();
            var maGd = $"VNP{DateTime.UtcNow:yyyyMMddHHmmss}{random.Next(100, 999)}";

            return Ok(new KetQuaVnPayDto
            {
                ThanhCong = true,
                MaDon = dto.MaDon,
                MaGiaoDichVnpay = maGd,
                SoTien = dto.SoTien > 0 ? dto.SoTien : (donThue.TongTienCoc + donThue.TongTienThue),
                MaPhanHoi = "00",
                ThongBao = "Thanh toán tiền cọc bảo đảm qua Cổng VNPAY Sandbox thành công! Hệ thống đã ghi nhận và chuẩn bị bàn giao thiết bị."
            });
        }
    }
}
