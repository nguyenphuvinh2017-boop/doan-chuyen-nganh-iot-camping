using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DoAn_IoT.Backend.Data;
using DoAn_IoT.Backend.Models;
using DoAn_IoT.Backend.Services;

namespace DoAn_IoT.Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class XacThucController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IJwtService _jwtService;

        public XacThucController(ApplicationDbContext context, IJwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;
        }

        // POST: api/xacthuc/dang-ky
        [HttpPost("dang-ky")]
        public async Task<IActionResult> DangKy([FromBody] DangKyDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var emailDaTonTai = await _context.NguoiDungs.AnyAsync(x => x.Email.ToLower() == dto.Email.ToLower());
            if (emailDaTonTai)
            {
                return BadRequest(new { ThongBao = "Email nay da duoc dang ky tren he thong!" });
            }

            var cleanPhone = new string((dto.SoDienThoai ?? string.Empty).Where(char.IsDigit).ToArray());
            if (!string.IsNullOrWhiteSpace(dto.SoDienThoai) && cleanPhone.Length != 10)
            {
                return BadRequest(new { ThongBao = "Số điện thoại phải gồm đúng 10 chữ số (bắt đầu bằng số 0)!" });
            }

            var hash = BCrypt.Net.BCrypt.HashPassword(dto.MatKhau);
            var nguoiDung = new NguoiDung
            {
                HoTen = dto.HoTen,
                Email = dto.Email.ToLower(),
                SoDienThoai = cleanPhone,
                MatKhauHash = hash,
                VaiTro = string.IsNullOrWhiteSpace(dto.VaiTro) ? "Customer" : dto.VaiTro,
                NgayTao = DateTime.UtcNow
            };

            _context.NguoiDungs.Add(nguoiDung);
            await _context.SaveChangesAsync();

            var token = _jwtService.TaoToken(nguoiDung);

            return Ok(new KetQuaDangNhapDto
            {
                Token = token,
                Id = nguoiDung.Id,
                HoTen = nguoiDung.HoTen,
                Email = nguoiDung.Email,
                SoDienThoai = nguoiDung.SoDienThoai,
                VaiTro = nguoiDung.VaiTro
            });
        }

        // POST: api/xacthuc/dang-nhap
        [HttpPost("dang-nhap")]
        public async Task<IActionResult> DangNhap([FromBody] DangNhapDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var nguoiDung = await _context.NguoiDungs.FirstOrDefaultAsync(x => x.Email.ToLower() == dto.Email.ToLower());
            if (nguoiDung == null)
            {
                return Unauthorized(new { ThongBao = "Email hoac mat khau khong chinh xac!" });
            }

            bool hopLe = BCrypt.Net.BCrypt.Verify(dto.MatKhau, nguoiDung.MatKhauHash);
            if (!hopLe)
            {
                return Unauthorized(new { ThongBao = "Email hoac mat khau khong chinh xac!" });
            }

            var token = _jwtService.TaoToken(nguoiDung);

            return Ok(new KetQuaDangNhapDto
            {
                Token = token,
                Id = nguoiDung.Id,
                HoTen = nguoiDung.HoTen,
                Email = nguoiDung.Email,
                SoDienThoai = nguoiDung.SoDienThoai,
                VaiTro = nguoiDung.VaiTro
            });
        }

        // GET: api/xacthuc/thong-tin-ca-nhan
        [Authorize]
        [HttpGet("thong-tin-ca-nhan")]
        public async Task<IActionResult> ThongTinCaNhan()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out var userId))
            {
                return Unauthorized();
            }

            var user = await _context.NguoiDungs.FindAsync(userId);
            if (user == null)
            {
                return NotFound(new { ThongBao = "Khong tim thay nguoi dung!" });
            }

            return Ok(new
            {
                user.Id,
                user.HoTen,
                user.Email,
                user.SoDienThoai,
                user.VaiTro,
                user.NgayTao
            });
        }

        // PUT: api/xacthuc/cap-nhat-thong-tin
        [HttpPut("cap-nhat-thong-tin")]
        public async Task<IActionResult> CapNhatThongTin([FromBody] CapNhatNguoiDungDto dto)
        {
            NguoiDung? user = null;
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(userIdStr, out var userId))
            {
                user = await _context.NguoiDungs.FindAsync(userId);
            }

            if (user == null && !string.IsNullOrWhiteSpace(dto.Email))
            {
                user = await _context.NguoiDungs.FirstOrDefaultAsync(x => x.Email.ToLower() == dto.Email.ToLower());
            }

            if (user != null)
            {
                if (!string.IsNullOrWhiteSpace(dto.HoTen))
                    user.HoTen = dto.HoTen.Trim();

                if (!string.IsNullOrWhiteSpace(dto.SoDienThoai))
                {
                    var cleanPhone = new string(dto.SoDienThoai.Where(char.IsDigit).ToArray());
                    if (cleanPhone.Length != 10)
                    {
                        return BadRequest(new { ThongBao = "Số điện thoại phải gồm đúng 10 chữ số!" });
                    }
                    user.SoDienThoai = cleanPhone;
                }

                await _context.SaveChangesAsync();
                return Ok(new
                {
                    ThongBao = "Lưu thông tin thành công!",
                    user.Id,
                    user.HoTen,
                    user.Email,
                    user.SoDienThoai,
                    user.VaiTro
                });
            }

            return Ok(new { ThongBao = "Đã ghi nhận thông tin khách hàng." });
        }

        // POST: api/xacthuc/quen-mat-khau
        [HttpPost("quen-mat-khau")]
        public async Task<IActionResult> QuenMatKhau([FromBody] QuenMatKhauDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var cleanEmail = dto.Email.Trim().ToLower();
            var user = await _context.NguoiDungs.FirstOrDefaultAsync(x => x.Email.ToLower() == cleanEmail);
            if (user == null)
            {
                return NotFound(new { ThongBao = "Không tìm thấy tài khoản với email này trên hệ thống!" });
            }

            user.MatKhauHash = BCrypt.Net.BCrypt.HashPassword(dto.MatKhauMoi);
            await _context.SaveChangesAsync();

            return Ok(new { ThongBao = "Đặt lại mật khẩu mới thành công! Bạn có thể đăng nhập ngay với mật khẩu mới." });
        }
    }
}
