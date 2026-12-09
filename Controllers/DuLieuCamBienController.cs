using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DoAn_IoT.Backend.Data;
using DoAn_IoT.Backend.Models;

namespace DoAn_IoT.Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DuLieuCamBienController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DuLieuCamBienController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/dylieucambien/danh-sach-tram
        [HttpGet("danh-sach-tram")]
        public async Task<IActionResult> LayDanhSachTram()
        {
            var dsTram = await _context.TramIoTs.ToListAsync();
            return Ok(dsTram);
        }

        // GET: api/dulieucambien/nhat-ky?maTram=TRAM_01&limit=50
        [HttpGet("nhat-ky")]
        public async Task<IActionResult> LayNhatKy([FromQuery] string? maTram, [FromQuery] int limit = 50)
        {
            var query = _context.NhatKyCamBiens.AsQueryable();

            if (!string.IsNullOrWhiteSpace(maTram))
            {
                query = query.Where(x => x.MaTram == maTram);
            }

            var result = await query
                .OrderByDescending(x => x.ThoiGianDo)
                .Take(Math.Min(limit, 200))
                .Select(x => new
                {
                    x.Id,
                    x.MaTram,
                    x.NhietDo,
                    x.DoAm,
                    x.CoMua,
                    ThoiGianDo = DateTime.SpecifyKind(x.ThoiGianDo, DateTimeKind.Utc)
                })
                .ToListAsync();

            return Ok(result);
        }

        // GET: api/dulieucambien/moi-nhat?maTram=TRAM_01
        [HttpGet("moi-nhat")]
        public async Task<IActionResult> LayDuLieuMoiNhat([FromQuery] string maTram = "TRAM_01")
        {
            var latest = await _context.NhatKyCamBiens
                .Where(x => x.MaTram == maTram)
                .OrderByDescending(x => x.ThoiGianDo)
                .FirstOrDefaultAsync();

            if (latest == null)
            {
                return NotFound(new { ThongBao = $"Chưa có dữ liệu cảm biến cho trạm {maTram}" });
            }

            var thoiGianUtc = DateTime.SpecifyKind(latest.ThoiGianDo, DateTimeKind.Utc);
            return Ok(new
            {
                latest.Id,
                latest.MaTram,
                latest.NhietDo,
                latest.DoAm,
                latest.CoMua,
                ThoiGianDo = thoiGianUtc,
                SecondsAgo = Math.Max(0, (DateTime.UtcNow - thoiGianUtc).TotalSeconds)
            });
        }
    }
}
