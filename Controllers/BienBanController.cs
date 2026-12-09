using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PdfSharpCore.Drawing;
using PdfSharpCore.Pdf;
using DoAn_IoT.Backend.Data;
using DoAn_IoT.Backend.Models;

namespace DoAn_IoT.Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BienBanController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public BienBanController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/bienban/xuat-pdf hoặc api/bienban/xuat-pdf/{maDon}
        [HttpGet("xuat-pdf/{maDon?}")]
        [HttpGet("xuat-pdf")]
        public async Task<IActionResult> XuatPdfBienBan(string? maDon = null, [FromQuery] bool download = false)
        {
            DonThue? donThue = null;

            if (!string.IsNullOrWhiteSpace(maDon))
            {
                donThue = await _context.DonThues
                    .Include(x => x.KhachHang)
                    .Include(x => x.ChiTietDonThues)
                        .ThenInclude(ct => ct.ThietBi)
                    .FirstOrDefaultAsync(x => x.MaDon == maDon);
            }

            if (donThue == null)
            {
                donThue = await _context.DonThues
                    .Include(x => x.KhachHang)
                    .Include(x => x.ChiTietDonThues)
                        .ThenInclude(ct => ct.ThietBi)
                    .OrderByDescending(x => x.NgayTao)
                    .FirstOrDefaultAsync();
            }

            if (donThue == null)
            {
                donThue = new DonThue
                {
                    MaDon = "HD-20260927-01",
                    KhachHang = new NguoiDung
                    {
                        HoTen = "Nguyen Van An",
                        SoDienThoai = "0912.345.678",
                        Email = "nguyenvanan@gmail.com"
                    },
                    NgayBatDau = DateTime.UtcNow,
                    NgayKetThuc = DateTime.UtcNow.AddDays(3),
                    TongTienThue = 155000m,
                    TongTienCoc = 620000m,
                    TrangThai = "DangThue",
                    ChiTietDonThues = new List<ChiTietDonThue>
                    {
                        new ChiTietDonThue
                        {
                            MaThietBi = "TB001",
                            SoLuong = 1,
                            DonGiaThue = 120000m,
                            TienCoc = 500000m,
                            ThietBi = new ThietBi
                            {
                                MaThietBi = "TB001",
                                TenThietBi = "Leu cam trai 4 nguoi Eureka",
                                TinhTrang = "Day du khung, coc leu, vai sach"
                            }
                        },
                        new ChiTietDonThue
                        {
                            MaThietBi = "TB003",
                            SoLuong = 1,
                            DonGiaThue = 35000m,
                            TienCoc = 120000m,
                            ThietBi = new ThietBi
                            {
                                MaThietBi = "TB003",
                                TenThietBi = "Bep ga da ngoai mini gap gon",
                                TinhTrang = "Danh lua tot, co hop bao ve"
                            }
                        }
                    }
                };
            }

            var doc = new PdfDocument();
            doc.Info.Title = $"BienBan_{donThue.MaDon}";

            var page = doc.AddPage();
            page.Size = PdfSharpCore.PageSize.A4;
            var gfx = XGraphics.FromPdfPage(page);

            var fontTieuDe = new XFont("Arial", 13, XFontStyle.Bold);
            var fontMuc = new XFont("Arial", 10, XFontStyle.Bold);
            var fontChu = new XFont("Arial", 9, XFontStyle.Regular);
            var fontChuNghieng = new XFont("Arial", 8, XFontStyle.Italic);

            double y = 40;
            double left = 40;
            double right = page.Width - 40;

            gfx.DrawString("BIÊN BẢN BÀN GIAO THIẾT BỊ VÀ ĐỐI SOÁT HOÀN CỌC", fontTieuDe, XBrushes.Black,
                new XRect(0, y, page.Width, 25), XStringFormats.TopCenter);
            y += 35;

            gfx.DrawString("I. THÔNG TIN KHÁCH THUÊ VÀ HỢP ĐỒNG", fontMuc, XBrushes.Black, left, y);
            y += 18;
            gfx.DrawString($"Họ và tên khách hàng: {donThue.KhachHang?.HoTen ?? "Khách lẻ"}", fontChu, XBrushes.Black, left + 10, y);
            y += 15;
            gfx.DrawString($"Số điện thoại: {donThue.KhachHang?.SoDienThoai ?? "0912.345.678"}", fontChu, XBrushes.Black, left + 10, y);
            y += 15;
            gfx.DrawString($"Mã đơn đặt thuê: {donThue.MaDon}", fontChu, XBrushes.Black, left + 10, y);
            y += 15;
            gfx.DrawString($"Thời gian thuê: Từ {donThue.NgayBatDau:dd/MM/yyyy} đến {donThue.NgayKetThuc:dd/MM/yyyy}", fontChu, XBrushes.Black, left + 10, y);
            y += 25;

            gfx.DrawString("II. CHI TIẾT TRANG THIẾT BỊ BÀN GIAO VÀ TIỀN CỌC", fontMuc, XBrushes.Black, left, y);
            y += 18;

            double[] colW = { 30, 60, 180, 45, 120, 80 };
            string[] headers = { "STT", "Mã TB", "Tên thiết bị", "SL", "Tình trạng lúc giao", "Tiền cọc (VNĐ)" };

            double curX = left;
            for (int i = 0; i < headers.Length; i++)
            {
                gfx.DrawRectangle(XPens.Black, XBrushes.LightGray, curX, y, colW[i], 20);
                gfx.DrawString(headers[i], fontMuc, XBrushes.Black, new XRect(curX, y + 4, colW[i], 16), XStringFormats.TopCenter);
                curX += colW[i];
            }
            y += 20;

            int stt = 1;
            decimal tongCoc = 0;
            foreach (var item in donThue.ChiTietDonThues)
            {
                curX = left;
                gfx.DrawRectangle(XPens.Black, curX, y, colW[0], 20);
                gfx.DrawString(stt.ToString(), fontChu, XBrushes.Black, new XRect(curX, y + 4, colW[0], 16), XStringFormats.TopCenter);
                curX += colW[0];

                gfx.DrawRectangle(XPens.Black, curX, y, colW[1], 20);
                gfx.DrawString(item.MaThietBi, fontChu, XBrushes.Black, new XRect(curX, y + 4, colW[1], 16), XStringFormats.TopCenter);
                curX += colW[1];

                gfx.DrawRectangle(XPens.Black, curX, y, colW[2], 20);
                gfx.DrawString(item.ThietBi?.TenThietBi ?? item.MaThietBi, fontChu, XBrushes.Black, new XRect(curX + 5, y + 4, colW[2] - 10, 16), XStringFormats.TopLeft);
                curX += colW[2];

                gfx.DrawRectangle(XPens.Black, curX, y, colW[3], 20);
                gfx.DrawString(item.SoLuong.ToString(), fontChu, XBrushes.Black, new XRect(curX, y + 4, colW[3], 16), XStringFormats.TopCenter);
                curX += colW[3];

                gfx.DrawRectangle(XPens.Black, curX, y, colW[4], 20);
                gfx.DrawString(item.ThietBi?.TinhTrang ?? "Tốt", fontChu, XBrushes.Black, new XRect(curX + 5, y + 4, colW[4] - 10, 16), XStringFormats.TopLeft);
                curX += colW[4];

                decimal tienCocMon = item.TienCoc * item.SoLuong;
                gfx.DrawRectangle(XPens.Black, curX, y, colW[5], 20);
                gfx.DrawString($"{tienCocMon:N0}", fontChu, XBrushes.Black, new XRect(curX, y + 4, colW[5] - 5, 16), XStringFormats.TopRight);

                tongCoc += tienCocMon;
                stt++;
                y += 20;
            }

            curX = left;
            double tongW = colW[0] + colW[1] + colW[2] + colW[3] + colW[4];
            gfx.DrawRectangle(XPens.Black, curX, y, tongW, 20);
            gfx.DrawString("CỘNG (Tổng số tiền cọc bàn giao):", fontMuc, XBrushes.Black, new XRect(curX + 10, y + 4, tongW - 20, 16), XStringFormats.TopLeft);
            curX += tongW;
            gfx.DrawRectangle(XPens.Black, curX, y, colW[5], 20);
            gfx.DrawString($"{tongCoc:N0}", fontMuc, XBrushes.Black, new XRect(curX, y + 4, colW[5] - 5, 16), XStringFormats.TopRight);
            y += 35;

            gfx.DrawString("III. NGHIỆM THU THU HỒI VÀ ĐỐI SOÁT HOÀN CỌC", fontMuc, XBrushes.Black, left, y);
            y += 18;
            gfx.DrawString("Hiện trạng khi nhận lại: Toàn bộ thiết bị đầy đủ phụ kiện, không hư rách, hoạt động bình thường.", fontChu, XBrushes.Black, left + 10, y);
            y += 15;
            gfx.DrawString("Chi phí khấu trừ hư hại / trễ hạn: 0 VNĐ", fontChu, XBrushes.Black, left + 10, y);
            y += 15;
            gfx.DrawString("Phương thức hoàn trả: Chuyển khoản hoàn tiền qua VNPAY", fontChu, XBrushes.Black, left + 10, y);
            y += 18;
            gfx.DrawString($"SỐ TIỀN CỌC THỰC TẾ HOÀN TRẢ KHÁCH: {tongCoc:N0} VNĐ", fontMuc, XBrushes.Black, left + 10, y);
            y += 40;

            double signY = y;
            gfx.DrawString("ĐẠI DIỆN TRẠM KIỂM KÊ", fontMuc, XBrushes.Black, new XRect(left, signY, 200, 20), XStringFormats.TopCenter);
            gfx.DrawString("(Ký và ghi rõ họ tên)", fontChuNghieng, XBrushes.Black, new XRect(left, signY + 15, 200, 20), XStringFormats.TopCenter);

            double rightColX = right - 200;
            gfx.DrawString("KHÁCH HÀNG THUÊ ĐỒ", fontMuc, XBrushes.Black, new XRect(rightColX, signY, 200, 20), XStringFormats.TopCenter);
            gfx.DrawString("(Ký và ghi rõ họ tên)", fontChuNghieng, XBrushes.Black, new XRect(rightColX, signY + 15, 200, 20), XStringFormats.TopCenter);

            using var stream = new MemoryStream();
            doc.Save(stream, false);
            var pdfBytes = stream.ToArray();

            if (download)
            {
                return File(pdfBytes, "application/pdf", $"BienBan_BanGiao_{donThue.MaDon}.pdf");
            }

            Response.Headers["Content-Disposition"] = "inline; filename=BienBan_BanGiao.pdf";
            return File(pdfBytes, "application/pdf");
        }
    }
}
