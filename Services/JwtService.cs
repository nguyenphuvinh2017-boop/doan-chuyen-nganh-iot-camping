using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using DoAn_IoT.Backend.Models;

namespace DoAn_IoT.Backend.Services
{
    public class JwtService : IJwtService
    {
        private readonly IConfiguration _config;

        public JwtService(IConfiguration config)
        {
            _config = config;
        }

        public string TaoToken(NguoiDung nguoiDung)
        {
            var keyString = _config["Jwt:Key"] ?? "DoAnChuyenNganh_KhoaCNTT_DH_TaiNguyenMoiTruong_TPHCM_2026_SecretKey";
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyString));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, nguoiDung.Id.ToString()),
                new Claim(ClaimTypes.Email, nguoiDung.Email),
                new Claim(ClaimTypes.Name, nguoiDung.HoTen),
                new Claim(ClaimTypes.Role, nguoiDung.VaiTro)
            };

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"] ?? "DoAn_IoT_Backend",
                audience: _config["Jwt:Audience"] ?? "DoAn_IoT_Frontend",
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
