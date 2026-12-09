IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
CREATE TABLE [TramIoT] (
    [MaTram] nvarchar(50) NOT NULL,
    [TenTram] nvarchar(100) NOT NULL,
    [ViTri] nvarchar(255) NOT NULL,
    [NgayTao] datetime2 NOT NULL,
    CONSTRAINT [PK_TramIoT] PRIMARY KEY ([MaTram])
);

CREATE TABLE [NhatKyCamBien] (
    [Id] bigint NOT NULL IDENTITY,
    [MaTram] nvarchar(50) NOT NULL,
    [NhietDo] decimal(5,2) NOT NULL,
    [DoAm] decimal(5,2) NOT NULL,
    [CoMua] bit NOT NULL,
    [ThoiGianDo] datetime2 NOT NULL,
    CONSTRAINT [PK_NhatKyCamBien] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_NhatKyCamBien_TramIoT_MaTram] FOREIGN KEY ([MaTram]) REFERENCES [TramIoT] ([MaTram]) ON DELETE CASCADE
);

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'MaTram', N'NgayTao', N'TenTram', N'ViTri') AND [object_id] = OBJECT_ID(N'[TramIoT]'))
    SET IDENTITY_INSERT [TramIoT] ON;
INSERT INTO [TramIoT] ([MaTram], [NgayTao], [TenTram], [ViTri])
VALUES (N'TRAM_01', '2026-01-01T00:00:00.0000000Z', N'Trạm Bãi Cắm Trại Khu A', N'Khu cắm trại hồ Trị An, Đồng Nai');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'MaTram', N'NgayTao', N'TenTram', N'ViTri') AND [object_id] = OBJECT_ID(N'[TramIoT]'))
    SET IDENTITY_INSERT [TramIoT] OFF;

CREATE INDEX [IX_NhatKyCamBien_MaTram_ThoiGianDo] ON [NhatKyCamBien] ([MaTram], [ThoiGianDo]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261012144250_InitialCreate', N'10.0.12');

COMMIT;
GO

BEGIN TRANSACTION;
DROP INDEX [IX_NhatKyCamBien_MaTram_ThoiGianDo] ON [NhatKyCamBien];

DELETE FROM [TramIoT]
WHERE [MaTram] = N'TRAM_01';
SELECT @@ROWCOUNT;


CREATE TABLE [DanhMuc] (
    [MaDanhMuc] nvarchar(50) NOT NULL,
    [TenDanhMuc] nvarchar(100) NOT NULL,
    [MoTa] nvarchar(255) NULL,
    CONSTRAINT [PK_DanhMuc] PRIMARY KEY ([MaDanhMuc])
);

CREATE TABLE [NguoiDung] (
    [Id] int NOT NULL IDENTITY,
    [HoTen] nvarchar(100) NOT NULL,
    [Email] nvarchar(100) NOT NULL,
    [SoDienThoai] nvarchar(20) NOT NULL,
    [MatKhauHash] nvarchar(255) NOT NULL,
    [VaiTro] nvarchar(20) NOT NULL,
    [NgayTao] datetime2 NOT NULL,
    CONSTRAINT [PK_NguoiDung] PRIMARY KEY ([Id])
);

CREATE TABLE [ThietBi] (
    [MaThietBi] nvarchar(50) NOT NULL,
    [TenThietBi] nvarchar(150) NOT NULL,
    [MaDanhMuc] nvarchar(50) NOT NULL,
    [DonGiaThueNgay] decimal(18,2) NOT NULL,
    [TienCoc] decimal(18,2) NOT NULL,
    [SoLuongKho] int NOT NULL,
    [TinhTrang] nvarchar(100) NOT NULL,
    [MoTaKyThuat] nvarchar(500) NULL,
    [NgayTao] datetime2 NOT NULL,
    CONSTRAINT [PK_ThietBi] PRIMARY KEY ([MaThietBi]),
    CONSTRAINT [FK_ThietBi_DanhMuc_MaDanhMuc] FOREIGN KEY ([MaDanhMuc]) REFERENCES [DanhMuc] ([MaDanhMuc]) ON DELETE NO ACTION
);

CREATE TABLE [DonThue] (
    [MaDon] nvarchar(50) NOT NULL,
    [NguoiDungId] int NOT NULL,
    [NgayBatDau] datetime2 NOT NULL,
    [NgayKetThuc] datetime2 NOT NULL,
    [TongTienThue] decimal(18,2) NOT NULL,
    [TongTienCoc] decimal(18,2) NOT NULL,
    [TrangThai] nvarchar(50) NOT NULL,
    [NgayTao] datetime2 NOT NULL,
    CONSTRAINT [PK_DonThue] PRIMARY KEY ([MaDon]),
    CONSTRAINT [FK_DonThue_NguoiDung_NguoiDungId] FOREIGN KEY ([NguoiDungId]) REFERENCES [NguoiDung] ([Id]) ON DELETE NO ACTION
);

CREATE TABLE [BienBanBanGiao] (
    [MaBienBan] nvarchar(50) NOT NULL,
    [MaDon] nvarchar(50) NOT NULL,
    [TenNhanVienKiemKe] nvarchar(100) NOT NULL,
    [TenKhachHang] nvarchar(100) NOT NULL,
    [SoDienThoai] nvarchar(20) NOT NULL,
    [ThoiGianGiao] datetime2 NOT NULL,
    [ThoiGianNhanLai] datetime2 NULL,
    [HienTrangKhiGiao] nvarchar(500) NOT NULL,
    [HienTrangKhiNhan] nvarchar(500) NOT NULL,
    [ChiPhiKhauTru] decimal(18,2) NOT NULL,
    [TienCocThucTeHoanTra] decimal(18,2) NOT NULL,
    [PhuongThucHoanTra] nvarchar(100) NOT NULL,
    [NgayTao] datetime2 NOT NULL,
    CONSTRAINT [PK_BienBanBanGiao] PRIMARY KEY ([MaBienBan]),
    CONSTRAINT [FK_BienBanBanGiao_DonThue_MaDon] FOREIGN KEY ([MaDon]) REFERENCES [DonThue] ([MaDon]) ON DELETE NO ACTION
);

CREATE TABLE [ChiTietDonThue] (
    [Id] int NOT NULL IDENTITY,
    [MaDon] nvarchar(50) NOT NULL,
    [MaThietBi] nvarchar(50) NOT NULL,
    [SoLuong] int NOT NULL,
    [DonGiaThue] decimal(18,2) NOT NULL,
    [TienCoc] decimal(18,2) NOT NULL,
    CONSTRAINT [PK_ChiTietDonThue] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ChiTietDonThue_DonThue_MaDon] FOREIGN KEY ([MaDon]) REFERENCES [DonThue] ([MaDon]) ON DELETE CASCADE,
    CONSTRAINT [FK_ChiTietDonThue_ThietBi_MaThietBi] FOREIGN KEY ([MaThietBi]) REFERENCES [ThietBi] ([MaThietBi]) ON DELETE NO ACTION
);

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'MaDanhMuc', N'MoTa', N'TenDanhMuc') AND [object_id] = OBJECT_ID(N'[DanhMuc]'))
    SET IDENTITY_INSERT [DanhMuc] ON;
INSERT INTO [DanhMuc] ([MaDanhMuc], [MoTa], [TenDanhMuc])
VALUES (N'BAN_GHE', N'Bàn ghế nhôm xếp gọn du lịch', N'Bàn ghế dã ngoại'),
(N'BEP', N'Bếp ga mini, bộ nồi dã ngoại gấp gọn', N'Bếp ga & Nấu nướng'),
(N'DEN', N'Đèn bão LED, đèn lều pin sạc', N'Đèn chiếu sáng'),
(N'LEU', N'Các loại lều 2-6 người chống mưa nắng', N'Lều cắm trại'),
(N'TUI_NGU', N'Túi ngủ giữ nhiệt, đệm hơi tự bơm', N'Túi ngủ & Đệm hơi');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'MaDanhMuc', N'MoTa', N'TenDanhMuc') AND [object_id] = OBJECT_ID(N'[DanhMuc]'))
    SET IDENTITY_INSERT [DanhMuc] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'MaTram', N'NgayTao', N'TenTram', N'ViTri') AND [object_id] = OBJECT_ID(N'[TramIoT]'))
    SET IDENTITY_INSERT [TramIoT] ON;
INSERT INTO [TramIoT] ([MaTram], [NgayTao], [TenTram], [ViTri])
VALUES (N'campsite1', '2026-01-01T00:00:00.0000000Z', N'Trạm Bãi Cắm Trại Khu 1', N'Khu cắm trại hồ Trị An, Đồng Nai');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'MaTram', N'NgayTao', N'TenTram', N'ViTri') AND [object_id] = OBJECT_ID(N'[TramIoT]'))
    SET IDENTITY_INSERT [TramIoT] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'MaThietBi', N'DonGiaThueNgay', N'MaDanhMuc', N'MoTaKyThuat', N'NgayTao', N'SoLuongKho', N'TenThietBi', N'TienCoc', N'TinhTrang') AND [object_id] = OBJECT_ID(N'[ThietBi]'))
    SET IDENTITY_INSERT [ThietBi] ON;
INSERT INTO [ThietBi] ([MaThietBi], [DonGiaThueNgay], [MaDanhMuc], [MoTaKyThuat], [NgayTao], [SoLuongKho], [TenThietBi], [TienCoc], [TinhTrang])
VALUES (N'TB001', 120000.0, N'LEU', N'Vải chống thấm PU3000mm, 2 lớp, khung nhôm', '2026-01-01T00:00:00.0000000Z', 15, N'Lều cắm trại 4 người Eureka', 500000.0, N'Mới 95%'),
(N'TB002', 40000.0, N'TUI_NGU', N'Chịu nhiệt 5-15 độ C, bông nén siêu nhẹ', '2026-01-01T00:00:00.0000000Z', 30, N'Túi ngủ dã ngoại Naturehike', 150000.0, N'Mới 98%'),
(N'TB003', 35000.0, N'BEP', N'Công suất 3500W, có đánh lửa điện tử', '2026-01-01T00:00:00.0000000Z', 20, N'Bếp ga dã ngoại mini gấp gọn', 120000.0, N'Mới 90%'),
(N'TB004', 25000.0, N'DEN', N'Pin 5200mAh tích hợp sạc dự phòng, sáng 12h', '2026-01-01T00:00:00.0000000Z', 25, N'Đèn bão chiếu sáng dã ngoại LED', 80000.0, N'Mới 100%'),
(N'TB005', 60000.0, N'BAN_GHE', N'Gồm 1 bàn cuộn + 4 ghế xếp gọn du lịch', '2026-01-01T00:00:00.0000000Z', 12, N'Bàn ghế dã ngoại hợp kim nhôm', 250000.0, N'Mới 95%');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'MaThietBi', N'DonGiaThueNgay', N'MaDanhMuc', N'MoTaKyThuat', N'NgayTao', N'SoLuongKho', N'TenThietBi', N'TienCoc', N'TinhTrang') AND [object_id] = OBJECT_ID(N'[ThietBi]'))
    SET IDENTITY_INSERT [ThietBi] OFF;

CREATE INDEX [IX_NhatKyCamBien_MaTram] ON [NhatKyCamBien] ([MaTram]);

CREATE INDEX [IX_BienBanBanGiao_MaDon] ON [BienBanBanGiao] ([MaDon]);

CREATE INDEX [IX_ChiTietDonThue_MaDon] ON [ChiTietDonThue] ([MaDon]);

CREATE INDEX [IX_ChiTietDonThue_MaThietBi] ON [ChiTietDonThue] ([MaThietBi]);

CREATE INDEX [IX_DonThue_NguoiDungId] ON [DonThue] ([NguoiDungId]);

CREATE UNIQUE INDEX [IX_NguoiDung_Email] ON [NguoiDung] ([Email]);

CREATE INDEX [IX_ThietBi_MaDanhMuc] ON [ThietBi] ([MaDanhMuc]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261026073137_BoSungBangTuan5', N'10.0.12');

COMMIT;
GO

