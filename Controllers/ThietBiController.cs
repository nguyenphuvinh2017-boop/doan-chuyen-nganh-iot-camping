using ClosedXML.Excel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DoAn_IoT.Backend.Data;
using DoAn_IoT.Backend.Models;

namespace DoAn_IoT.Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ThietBiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ThietBiController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/thietbi
        [HttpGet]
        public async Task<IActionResult> LayDanhSach([FromQuery] string? maDanhMuc, [FromQuery] string? tuKhoa)
        {
            var query = _context.ThietBis.Include(x => x.DanhMuc).AsQueryable();

            if (!string.IsNullOrWhiteSpace(maDanhMuc))
            {
                query = query.Where(x => x.MaDanhMuc == maDanhMuc);
            }

            if (!string.IsNullOrWhiteSpace(tuKhoa))
            {
                query = query.Where(x => x.TenThietBi.Contains(tuKhoa) || x.MaThietBi.Contains(tuKhoa));
            }

            var ds = await query.OrderBy(x => x.MaThietBi).ToListAsync();
            return Ok(ds);
        }

        // GET: api/thietbi/{ma}
        [HttpGet("{ma}")]
        public async Task<IActionResult> ChiTiet(string ma)
        {
            var item = await _context.ThietBis.Include(x => x.DanhMuc).FirstOrDefaultAsync(x => x.MaThietBi == ma);
            if (item == null)
            {
                return NotFound(new { ThongBao = "Khong tim thay thiet bi!" });
            }
            return Ok(item);
        }

        // POST: api/thietbi
        [HttpPost]
        public async Task<IActionResult> ThemMoi([FromBody] ThietBiDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.MaThietBi) || string.IsNullOrWhiteSpace(dto.TenThietBi))
            {
                return BadRequest(new { ThongBao = "Mã thiết bị và tên thiết bị không được để trống!" });
            }

            var ma = dto.MaThietBi.Trim().ToUpper();
            if (await _context.ThietBis.AnyAsync(x => x.MaThietBi == ma))
            {
                return BadRequest(new { ThongBao = $"Mã thiết bị '{ma}' đã tồn tại!" });
            }

            var maDM = string.IsNullOrWhiteSpace(dto.MaDanhMuc) ? "LEU" : dto.MaDanhMuc.Trim().ToUpper();
            if (!await _context.DanhMucs.AnyAsync(x => x.MaDanhMuc == maDM))
            {
                _context.DanhMucs.Add(new DanhMuc
                {
                    MaDanhMuc = maDM,
                    TenDanhMuc = maDM,
                    MoTa = "Tự động tạo khi thêm thiết bị"
                });
            }

            var entity = new ThietBi
            {
                MaThietBi = ma,
                TenThietBi = dto.TenThietBi.Trim(),
                MaDanhMuc = maDM,
                DonGiaThueNgay = dto.DonGiaThueNgay,
                TienCoc = dto.TienCoc,
                SoLuongKho = dto.SoLuongKho,
                TinhTrang = string.IsNullOrWhiteSpace(dto.TinhTrang) ? "Mới 100%" : dto.TinhTrang.Trim(),
                MoTaKyThuat = dto.MoTaKyThuat,
                NgayTao = DateTime.UtcNow
            };

            _context.ThietBis.Add(entity);
            await _context.SaveChangesAsync();

            return Ok(entity);
        }

        // PUT: api/thietbi/{ma}
        [HttpPut("{ma}")]
        public async Task<IActionResult> CapNhat(string ma, [FromBody] ThietBiDto dto)
        {
            if (dto == null)
            {
                return BadRequest(new { ThongBao = "Dữ liệu cập nhật không hợp lệ!" });
            }

            var item = await _context.ThietBis.FirstOrDefaultAsync(x => x.MaThietBi == ma);
            if (item == null)
            {
                return NotFound(new { ThongBao = "Không tìm thấy thiết bị cần cập nhật!" });
            }

            if (!string.IsNullOrWhiteSpace(dto.MaDanhMuc))
            {
                var maDM = dto.MaDanhMuc.Trim().ToUpper();
                if (!await _context.DanhMucs.AnyAsync(x => x.MaDanhMuc == maDM))
                {
                    _context.DanhMucs.Add(new DanhMuc
                    {
                        MaDanhMuc = maDM,
                        TenDanhMuc = maDM,
                        MoTa = "Tự động tạo khi cập nhật thiết bị"
                    });
                }
                item.MaDanhMuc = maDM;
            }

            if (!string.IsNullOrWhiteSpace(dto.TenThietBi)) item.TenThietBi = dto.TenThietBi.Trim();
            item.DonGiaThueNgay = dto.DonGiaThueNgay;
            item.TienCoc = dto.TienCoc;
            item.SoLuongKho = dto.SoLuongKho;
            if (!string.IsNullOrWhiteSpace(dto.TinhTrang)) item.TinhTrang = dto.TinhTrang.Trim();
            item.MoTaKyThuat = dto.MoTaKyThuat;

            await _context.SaveChangesAsync();
            return Ok(item);
        }

        // DELETE: api/thietbi/{ma}
        [HttpDelete("{ma}")]
        public async Task<IActionResult> Xoa(string ma)
        {
            var item = await _context.ThietBis.FirstOrDefaultAsync(x => x.MaThietBi == ma);
            if (item == null)
            {
                return NotFound(new { ThongBao = "Không tìm thấy thiết bị để xóa!" });
            }

            var dangDuocThue = await _context.ChiTietDonThues.AnyAsync(x => x.MaThietBi == ma);
            if (dangDuocThue)
            {
                return BadRequest(new { ThongBao = $"Thiết bị '{ma}' đang có trong dữ liệu đơn thuê, không thể xóa để bảo toàn dữ liệu biên bản đối soát. Bạn có thể sửa số lượng tồn về 0 hoặc chuyển trạng thái thành ngừng sử dụng!" });
            }

            _context.ThietBis.Remove(item);
            await _context.SaveChangesAsync();

            return Ok(new { ThongBao = $"Đã xóa thiết bị '{ma}' thành công!" });
        }

        // POST: api/thietbi/xoa-rac
        [HttpPost("xoa-rac")]
        public async Task<IActionResult> XoaDuLieuRac()
        {
            var dsRac = await _context.ThietBis.Where(x => !x.MaThietBi.StartsWith("TB")).ToListAsync();
            int countRac = dsRac.Count;
            if (countRac > 0)
            {
                _context.ThietBis.RemoveRange(dsRac);
                await _context.SaveChangesAsync();
            }

            var listChuan = new[] { "LEU", "TUI_NGU", "BEP", "DEN", "BAN_GHE" };
            var dsDMRac = await _context.DanhMucs.Where(x => !listChuan.Contains(x.MaDanhMuc)).ToListAsync();
            int countDMRac = dsDMRac.Count;
            if (countDMRac > 0)
            {
                _context.DanhMucs.RemoveRange(dsDMRac);
                await _context.SaveChangesAsync();
            }

            return Ok(new { ThongBao = $"Đã dọn sạch {countRac} thiết bị rác và {countDMRac} danh mục rác!" });
        }

        // POST: api/thietbi/import-excel
        [HttpPost("import-excel")]
        public async Task<IActionResult> NhapTuExcel(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { ThongBao = "Vui long chon tep tin Excel (.xlsx) hop le!" });
            }

            if (!file.FileName.EndsWith(".xlsx", StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { ThongBao = "Dinh dang khong dung. Chi ho tro tep tin .xlsx!" });
            }

            int countThanhCong = 0;
            int countCapNhat = 0;

            using var stream = file.OpenReadStream();
            using var workbook = new XLWorkbook(stream);
            var worksheet = workbook.Worksheets.FirstOrDefault();

            if (worksheet == null)
            {
                return BadRequest(new { ThongBao = "Tep Excel khong chua du lieu!" });
            }

            var rows = worksheet.RangeUsed()?.RowsUsed()?.Skip(1); // Bo qua dong tieu de
            if (rows == null)
            {
                return BadRequest(new { ThongBao = "Tep Excel rong!" });
            }

            foreach (var row in rows)
            {
                string maThietBi = row.Cell(1).GetString().Trim();
                string tenThietBi = row.Cell(2).GetString().Trim();
                string maDanhMuc = row.Cell(3).GetString().Trim();
                decimal donGiaThue = row.Cell(4).TryGetValue(out decimal dg) ? dg : 0;
                decimal tienCoc = row.Cell(5).TryGetValue(out decimal tc) ? tc : 0;
                int soLuongKho = row.Cell(6).TryGetValue(out int sl) ? sl : 0;
                string tinhTrang = row.Cell(7).GetString().Trim();
                string moTa = row.Cell(8).GetString().Trim();

                if (string.IsNullOrWhiteSpace(maThietBi) || string.IsNullOrWhiteSpace(tenThietBi))
                {
                    continue;
                }

                if (string.IsNullOrWhiteSpace(maDanhMuc))
                {
                    maDanhMuc = "KHAC";
                }

                if (!await _context.DanhMucs.AnyAsync(x => x.MaDanhMuc == maDanhMuc))
                {
                    _context.DanhMucs.Add(new DanhMuc
                    {
                        MaDanhMuc = maDanhMuc,
                        TenDanhMuc = $"Danh mục {maDanhMuc}",
                        MoTa = "Tự động sinh khi nạp từ Excel"
                    });
                    await _context.SaveChangesAsync();
                }

                var thietBi = await _context.ThietBis.FindAsync(maThietBi);
                if (thietBi == null)
                {
                    thietBi = new ThietBi
                    {
                        MaThietBi = maThietBi,
                        TenThietBi = tenThietBi,
                        MaDanhMuc = maDanhMuc,
                        DonGiaThueNgay = donGiaThue,
                        TienCoc = tienCoc,
                        SoLuongKho = soLuongKho,
                        TinhTrang = string.IsNullOrWhiteSpace(tinhTrang) ? "Mới 100%" : tinhTrang,
                        MoTaKyThuat = moTa,
                        NgayTao = DateTime.UtcNow
                    };
                    _context.ThietBis.Add(thietBi);
                    countThanhCong++;
                }
                else
                {
                    thietBi.TenThietBi = tenThietBi;
                    thietBi.MaDanhMuc = maDanhMuc;
                    thietBi.DonGiaThueNgay = donGiaThue;
                    thietBi.TienCoc = tienCoc;
                    thietBi.SoLuongKho = soLuongKho;
                    thietBi.TinhTrang = tinhTrang;
                    thietBi.MoTaKyThuat = moTa;
                    countCapNhat++;
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                ThongBao = "Xử lý tệp tin Excel thành công!",
                SoLuongThemMoi = countThanhCong,
                SoLuongCapNhat = countCapNhat,
                TongSoXuLy = countThanhCong + countCapNhat
            });
        }

        // GET: api/thietbi/export-excel
        [HttpGet("export-excel")]
        public async Task<IActionResult> XuatExcelDanhSach()
        {
            var dsThietBi = await _context.ThietBis.Include(x => x.DanhMuc).OrderBy(x => x.MaThietBi).ToListAsync();

            using var workbook = new XLWorkbook();
            var ws = workbook.Worksheets.Add("DanhSachThietBi");

            ws.Cell(1, 1).Value = "MaThietBi";
            ws.Cell(1, 2).Value = "TenThietBi";
            ws.Cell(1, 3).Value = "MaDanhMuc";
            ws.Cell(1, 4).Value = "DonGiaThueNgay";
            ws.Cell(1, 5).Value = "TienCoc";
            ws.Cell(1, 6).Value = "SoLuongKho";
            ws.Cell(1, 7).Value = "TinhTrang";
            ws.Cell(1, 8).Value = "MoTaKyThuat";

            var headerRange = ws.Range("A1:H1");
            headerRange.Style.Font.Bold = true;
            headerRange.Style.Fill.BackgroundColor = XLColor.LightGreen;
            headerRange.Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;

            int row = 2;
            foreach (var item in dsThietBi)
            {
                ws.Cell(row, 1).Value = item.MaThietBi;
                ws.Cell(row, 2).Value = item.TenThietBi;
                ws.Cell(row, 3).Value = item.MaDanhMuc;
                ws.Cell(row, 4).Value = item.DonGiaThueNgay;
                ws.Cell(row, 5).Value = item.TienCoc;
                ws.Cell(row, 6).Value = item.SoLuongKho;
                ws.Cell(row, 7).Value = item.TinhTrang;
                ws.Cell(row, 8).Value = item.MoTaKyThuat;
                row++;
            }

            ws.Columns().AdjustToContents();

            using var stream = new MemoryStream();
            workbook.SaveAs(stream);
            var content = stream.ToArray();

            return File(content, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"DanhSach_ThietBi_{DateTime.Now:yyyyMMdd_HHmm}.xlsx");
        }

        // GET: api/thietbi/tai-file-mau-excel
        [HttpGet("tai-file-mau-excel")]
        public IActionResult TaiFileMauExcel()
        {
            using var workbook = new XLWorkbook();
            var ws = workbook.Worksheets.Add("MauNhapThietBi");

            ws.Cell(1, 1).Value = "MaThietBi";
            ws.Cell(1, 2).Value = "TenThietBi";
            ws.Cell(1, 3).Value = "MaDanhMuc";
            ws.Cell(1, 4).Value = "DonGiaThueNgay";
            ws.Cell(1, 5).Value = "TienCoc";
            ws.Cell(1, 6).Value = "SoLuongKho";
            ws.Cell(1, 7).Value = "TinhTrang";
            ws.Cell(1, 8).Value = "MoTaKyThuat";

            var header = ws.Range("A1:H1");
            header.Style.Font.Bold = true;
            header.Style.Fill.BackgroundColor = XLColor.FromArgb(198, 239, 206);

            ws.Cell(2, 1).Value = "TB010";
            ws.Cell(2, 2).Value = "Lều vòm tự bung 2 người Coleman";
            ws.Cell(2, 3).Value = "LEU";
            ws.Cell(2, 4).Value = 90000;
            ws.Cell(2, 5).Value = 350000;
            ws.Cell(2, 6).Value = 10;
            ws.Cell(2, 7).Value = "Mới 100%";
            ws.Cell(2, 8).Value = "Vải Oxford 210D chống nước 2000mm, bung trong 10s";

            ws.Columns().AdjustToContents();

            using var stream = new MemoryStream();
            workbook.SaveAs(stream);
            var content = stream.ToArray();

            return File(content, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Mau_Nhap_ThietBi_Camping.xlsx");
        }
    }

    public class ThietBiDto
    {
        public string? MaThietBi { get; set; }
        public string? TenThietBi { get; set; }
        public string? MaDanhMuc { get; set; }
        public decimal DonGiaThueNgay { get; set; }
        public decimal TienCoc { get; set; }
        public int SoLuongKho { get; set; }
        public string? TinhTrang { get; set; }
        public string? MoTaKyThuat { get; set; }
    }
}
