using DoAn_IoT.Backend.Models;

namespace DoAn_IoT.Backend.Services
{
    public interface IJwtService
    {
        string TaoToken(NguoiDung nguoiDung);
    }
}
