using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using DoAn_IoT.Backend.Configuration;
using DoAn_IoT.Backend.Data;
using DoAn_IoT.Backend.Models;
using DoAn_IoT.Backend.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.Configure<CauHinhMqtt>(builder.Configuration.GetSection("CauHinhMqtt"));
builder.Services.AddHostedService<DichVuNhanMqtt>();

builder.Services.AddScoped<IJwtService, JwtService>();

var jwtKey = builder.Configuration["Jwt:Key"] ?? "DoAnChuyenNganh_KhoaCNTT_DH_TaiNguyenMoiTruong_TPHCM_2026_SecretKey";
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "DoAn_IoT_Backend",
        ValidateAudience = true,
        ValidAudience = builder.Configuration["Jwt:Audience"] ?? "DoAn_IoT_Frontend",
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});
builder.Services.AddAuthorization();

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });
builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    options.AddPolicy("ChoPhepTatCa", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    dbContext.Database.EnsureCreated();

    var admin = dbContext.NguoiDungs.FirstOrDefault(x => x.Email == "quantrivien@camping.vn" || x.Email == "admin@camping.vn" || x.VaiTro == "Admin");
    if (admin != null)
    {
        admin.HoTen = "Quản Trị Viên";
        admin.Email = "quantrivien@camping.vn";
        admin.MatKhauHash = BCrypt.Net.BCrypt.HashPassword("123456");
        admin.VaiTro = "Admin";
    }
    else
    {
        dbContext.NguoiDungs.Add(new NguoiDung
        {
            HoTen = "Quản Trị Viên",
            Email = "quantrivien@camping.vn",
            SoDienThoai = "0901234567",
            MatKhauHash = BCrypt.Net.BCrypt.HashPassword("123456"),
            VaiTro = "Admin",
            NgayTao = DateTime.UtcNow
        });
    }

    var staff = dbContext.NguoiDungs.FirstOrDefault(x => x.Email == "nhanvien@camping.vn" || x.Email == "staff@camping.vn" || x.VaiTro == "Staff");
    if (staff != null)
    {
        staff.HoTen = "Nhân Viên Trạm Kiểm Kê";
        staff.Email = "nhanvien@camping.vn";
        staff.MatKhauHash = BCrypt.Net.BCrypt.HashPassword("123456");
        staff.VaiTro = "Staff";
    }
    else
    {
        dbContext.NguoiDungs.Add(new NguoiDung
        {
            HoTen = "Nhân Viên Trạm Kiểm Kê",
            Email = "nhanvien@camping.vn",
            SoDienThoai = "0902345678",
            MatKhauHash = BCrypt.Net.BCrypt.HashPassword("123456"),
            VaiTro = "Staff",
            NgayTao = DateTime.UtcNow
        });
    }

    var customer = dbContext.NguoiDungs.FirstOrDefault(x => x.Email == "khachhang@camping.vn");
    if (customer == null)
    {
        customer = dbContext.NguoiDungs.FirstOrDefault(x => x.Email == "khachhang@gmail.com");
        if (customer != null)
        {
            customer.Email = "khachhang@camping.vn";
            customer.MatKhauHash = BCrypt.Net.BCrypt.HashPassword("123456");
            dbContext.NguoiDungs.Update(customer);
        }
        else
        {
            dbContext.NguoiDungs.Add(new NguoiDung
            {
                HoTen = "Khách Hàng Mẫu",
                Email = "khachhang@camping.vn",
                SoDienThoai = "0912345678",
                MatKhauHash = BCrypt.Net.BCrypt.HashPassword("123456"),
                VaiTro = "Customer",
                NgayTao = DateTime.UtcNow
            });
        }
    }
    else
    {
        customer.MatKhauHash = BCrypt.Net.BCrypt.HashPassword("123456");
        dbContext.NguoiDungs.Update(customer);
    }
    dbContext.SaveChanges();
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("ChoPhepTatCa");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapGet("/", () => Results.Ok(new
{
    DuAn = "He thong Web cho thue thiet bi da ngoai tich hop IoT",
    TuanHienTai = "Tuan 5 - Backend RESTful API & Xu ly Tep tin",
    TrangThai = "Hoat dong on dinh",
    ThoiGian = DateTime.UtcNow
}));

app.Run();
