using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DoAn_IoT.Backend.Data;
using DoAn_IoT.Backend.Models;

namespace DoAn_IoT.Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DonThueController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DonThueController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/donthue
        [HttpGet]
        public async Task<IActionResult> LayDanhSachDon([FromQuery] int limit = 50)
        {
            var ds = await _context.DonThues
                .Include(x => x.KhachHang)
                .Include(x => x.ChiTietDonThues)
                    .ThenInclude(ct => ct.ThietBi)
                .OrderByDescending(x => x.NgayTao)
                .Take(limit)
                .ToListAsync();

            return Ok(ds);
        }

        // GET: api/donthue/lich-su?email=...&soDienThoai=...&nguoiDungId=...
        [HttpGet("lich-su")]
        public async Task<IActionResult> LayLichSuDonThue([FromQuery] string? email = null, [FromQuery] string? soDienThoai = null, [FromQuery] int? nguoiDungId = null)
        {
            var query = _context.DonThues
                .Include(x => x.KhachHang)
                .Include(x => x.ChiTietDonThues)
                    .ThenInclude(ct => ct.ThietBi)
                .AsQueryable();

            if (nguoiDungId.HasValue && nguoiDungId.Value > 0)
            {
                query = query.Where(x => x.NguoiDungId == nguoiDungId.Value);
            }
            else if (!string.IsNullOrWhiteSpace(email) || !string.IsNullOrWhiteSpace(soDienThoai))
            {
                var cleanPhone = !string.IsNullOrWhiteSpace(soDienThoai) ? new string(soDienThoai.Where(char.IsDigit).ToArray()) : string.Empty;
                var cleanEmail = !string.IsNullOrWhiteSpace(email) ? email.Trim().ToLower() : string.Empty;
                query = query.Where(x => 
                    (!string.IsNullOrEmpty(cleanEmail) && x.KhachHang != null && x.KhachHang.Email.ToLower() == cleanEmail) ||
                    (!string.IsNullOrEmpty(cleanPhone) && x.KhachHang != null && x.KhachHang.SoDienThoai == cleanPhone)
                );
            }

            var ds = await query
                .OrderByDescending(x => x.NgayTao)
                .ToListAsync();

            return Ok(ds);
        }

        // GET: api/donthue/{maDon}
        [HttpGet("{maDon}")]
        public async Task<IActionResult> LayChiTiet(string maDon)
        {
            var don = await _context.DonThues
                .Include(x => x.KhachHang)
                .Include(x => x.ChiTietDonThues)
                    .ThenInclude(ct => ct.ThietBi)
                .FirstOrDefaultAsync(x => x.MaDon == maDon);

            if (don == null)
            {
                return NotFound(new { ThongBao = "Không tìm thấy đơn thuê!" });
            }

            return Ok(don);
        }

        // PUT: api/donthue/{maDon}/trang-thai
        [HttpPut("{maDon}/trang-thai")]
        public async Task<IActionResult> CapNhatTrangThai(string maDon, [FromBody] CapNhatTrangThaiDonDto dto)
        {
            var don = await _context.DonThues.FirstOrDefaultAsync(x => x.MaDon == maDon);
            if (don == null)
            {
                return NotFound(new { ThongBao = "Không tìm thấy đơn thuê!" });
            }

            don.TrangThai = dto.TrangThai;

            var bienBan = await _context.BienBanBanGiaos.FirstOrDefaultAsync(x => x.MaDon == maDon);
            if (bienBan != null)
            {
                if (dto.TrangThai == "DangThue")
                {
                    bienBan.HienTrangKhiGiao = "Đã xác nhận bàn giao đầy đủ thiết bị và nhận cọc";
                }
                else if (dto.TrangThai == "HoanThanh")
                {
                    bienBan.HienTrangKhiNhan = "Đã nghiệm thu thiết bị hoạt động tốt, đã hoàn trả đủ tiền cọc";
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                ThongBao = "Cập nhật trạng thái đơn thuê thành công!",
                don.MaDon,
                don.TrangThai
            });
        }

        // POST: api/donthue
        [HttpPost]
        public async Task<IActionResult> TaoDonThue([FromBody] TaoDonThueDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            if (dto.DanhSachMon == null || !dto.DanhSachMon.Any())
            {
                return BadRequest(new { ThongBao = "Giỏ hàng không có sản phẩm nào!" });
            }

            var cleanPhone = new string((dto.SoDienThoai ?? string.Empty).Where(char.IsDigit).ToArray());
            if (cleanPhone.Length != 10)
            {
                return BadRequest(new { ThongBao = "Số điện thoại khách hàng phải gồm đúng 10 chữ số!" });
            }

            var email = string.IsNullOrWhiteSpace(dto.Email) 
                ? $"khach_{DateTime.UtcNow:yyyyMMddHHmmss}@camping.vn" 
                : dto.Email.Trim().ToLower();

            var khachHang = await _context.NguoiDungs.FirstOrDefaultAsync(x => x.SoDienThoai == cleanPhone || x.Email == email);
            if (khachHang == null)
            {
                khachHang = new NguoiDung
                {
                    HoTen = dto.HoTenKhachHang.Trim(),
                    SoDienThoai = cleanPhone,
                    Email = email,
                    MatKhauHash = BCrypt.Net.BCrypt.HashPassword("Khach@123"),
                    VaiTro = "Customer",
                    NgayTao = DateTime.UtcNow
                };
                _context.NguoiDungs.Add(khachHang);
                await _context.SaveChangesAsync();
            }
            else
            {
                khachHang.HoTen = dto.HoTenKhachHang.Trim();
                await _context.SaveChangesAsync();
            }

            var start = dto.NgayBatDau;
            var end = dto.NgayKetThuc;
            int soNgayThue = (int)(end.Date - start.Date).TotalDays;
            if (soNgayThue <= 0) soNgayThue = 1;

            string todayPrefix = $"HD-{DateTime.UtcNow:yyyyMMdd}-";
            var countToday = await _context.DonThues.CountAsync(x => x.MaDon.StartsWith(todayPrefix));
            string maDon = $"{todayPrefix}{(countToday + 1):D3}";

            decimal tongTienThue = 0;
            decimal tongTienCoc = 0;
            var chiTietList = new List<ChiTietDonThue>();

            foreach (var mon in dto.DanhSachMon)
            {
                var thietBi = await _context.ThietBis.FindAsync(mon.MaThietBi);
                if (thietBi != null && mon.SoLuong > 0)
                {
                    decimal tienThueMon = thietBi.DonGiaThueNgay * mon.SoLuong * soNgayThue;
                    decimal tienCocMon = thietBi.TienCoc * mon.SoLuong;

                    tongTienThue += tienThueMon;
                    tongTienCoc += tienCocMon;

                    chiTietList.Add(new ChiTietDonThue
                    {
                        MaDon = maDon,
                        MaThietBi = mon.MaThietBi,
                        SoLuong = mon.SoLuong,
                        DonGiaThue = thietBi.DonGiaThueNgay,
                        TienCoc = thietBi.TienCoc
                    });
                }
            }

            string trangThaiKhoiTao = (dto.PhuongThucThanhToan == "TAI_QUAY") ? "ChoXacNhan" : "ChoThanhToan";

            var donThue = new DonThue
            {
                MaDon = maDon,
                NguoiDungId = khachHang.Id,
                NgayBatDau = start,
                NgayKetThuc = end,
                TongTienThue = tongTienThue,
                TongTienCoc = tongTienCoc,
                TrangThai = trangThaiKhoiTao,
                NgayTao = DateTime.UtcNow,
                ChiTietDonThues = chiTietList
            };

            _context.DonThues.Add(donThue);

            string maBienBan = $"BB-{maDon.Replace("HD-", "")}";
            var bienBan = new BienBanBanGiao
            {
                MaBienBan = maBienBan,
                MaDon = maDon,
                TenKhachHang = khachHang.HoTen,
                SoDienThoai = khachHang.SoDienThoai,
                TenNhanVienKiemKe = string.Empty,
                ThoiGianGiao = start,
                ThoiGianNhanLai = end,
                HienTrangKhiGiao = "Đầy đủ phụ kiện, hoạt động bình thường, vải sạch",
                HienTrangKhiNhan = "Toàn bộ thiết bị đầy đủ, không hư rách",
                ChiPhiKhauTru = 0,
                TienCocThucTeHoanTra = tongTienCoc,
                PhuongThucHoanTra = "Chuyển khoản hoàn tiền qua VNPAY",
                NgayTao = DateTime.UtcNow
            };

            _context.BienBanBanGiaos.Add(bienBan);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                MaDon = maDon,
                MaBienBan = maBienBan,
                KhachHang = khachHang.HoTen,
                SoDienThoai = khachHang.SoDienThoai,
                SoNgayThue = soNgayThue,
                TongTienThue = tongTienThue,
                TongTienCoc = tongTienCoc,
                TongThanhToan = tongTienThue + tongTienCoc,
                ThongBao = "Đặt thuê thiết bị thành công! Biên bản bàn giao đã được khởi tạo."
            });
        }
    }
}
