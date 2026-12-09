using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;
using MQTTnet;
using DoAn_IoT.Backend.Configuration;
using DoAn_IoT.Backend.Data;
using DoAn_IoT.Backend.Models;

namespace DoAn_IoT.Backend.Services
{
    public class DichVuNhanMqtt : BackgroundService
    {
        private readonly ILogger<DichVuNhanMqtt> _logger;
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly CauHinhMqtt _cauHinhMqtt;
        private IMqttClient? _mqttClient;

        public DichVuNhanMqtt(
            ILogger<DichVuNhanMqtt> logger,
            IServiceScopeFactory scopeFactory,
            IOptions<CauHinhMqtt> options)
        {
            _logger = logger;
            _scopeFactory = scopeFactory;
            _cauHinhMqtt = options.Value;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("[MQTT] Khoi dong dich vu nhan du lieu...");

            var factory = new MqttClientFactory();
            _mqttClient = factory.CreateMqttClient();

            _mqttClient.ApplicationMessageReceivedAsync += XuLyBanTinDenAsync;

            _mqttClient.DisconnectedAsync += e =>
            {
                _logger.LogWarning("[MQTT] Mat ket noi broker ({Reason}). Dang thu ket noi lai...", e.Reason);
                return Task.CompletedTask;
            };

            while (!stoppingToken.IsCancellationRequested)
            {
                if (!_mqttClient.IsConnected)
                {
                    try
                    {
                        var uniqueClientId = $"{_cauHinhMqtt.ClientId}_{Guid.NewGuid().ToString("N")[..8]}";
                        var options = new MqttClientOptionsBuilder()
                            .WithTcpServer(_cauHinhMqtt.Broker, _cauHinhMqtt.Port)
                            .WithClientId(uniqueClientId)
                            .WithCleanSession()
                            .WithKeepAlivePeriod(TimeSpan.FromSeconds(30))
                            .WithTimeout(TimeSpan.FromSeconds(10))
                            .Build();

                        _logger.LogInformation("[MQTT] Dang ket noi toi {Broker}:{Port} (Client ID: {ClientId})...", 
                            _cauHinhMqtt.Broker, _cauHinhMqtt.Port, uniqueClientId);

                        var connResult = await _mqttClient.ConnectAsync(options, stoppingToken);

                        if (connResult.ResultCode == MqttClientConnectResultCode.Success)
                        {
                            _logger.LogInformation("[MQTT] Ket noi broker thanh cong.");
                            await _mqttClient.SubscribeAsync(_cauHinhMqtt.Topic, cancellationToken: stoppingToken);
                            _logger.LogInformation("[MQTT] Da dang ky lang nghe chu de: {Topic}", _cauHinhMqtt.Topic);
                        }
                        else
                        {
                            _logger.LogWarning("[MQTT] Ket noi that bai ({ResultCode}). Thu lai sau 5s...", connResult.ResultCode);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError("[MQTT] Loi ket noi broker: {Message}. Thu lai sau 5s...", ex.Message);
                    }
                }

                try
                {
                    await Task.Delay(5000, stoppingToken);
                }
                catch (OperationCanceledException)
                {
                    break;
                }
            }

            _logger.LogInformation("[MQTT] Dung dich vu nhan du lieu.");
        }

        private async Task XuLyBanTinDenAsync(MqttApplicationMessageReceivedEventArgs e)
        {
            var topic = e.ApplicationMessage.Topic;
            var payloadString = Encoding.UTF8.GetString(e.ApplicationMessage.Payload);

            _logger.LogInformation("[MQTT] Nhan du lieu tu chu de [{Topic}]: {Payload}", topic, payloadString);

            try
            {
                var payload = JsonSerializer.Deserialize<DuLieuCamBienDto>(payloadString, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                if (payload == null)
                {
                    _logger.LogWarning("[MQTT] Du lieu nhan duoc khong hop le hoac rong!");
                    return;
                }

                var segments = topic.Split('/', StringSplitOptions.RemoveEmptyEntries);
                string fallbackTram = "campsite1";
                if (segments.Length >= 2)
                {
                    fallbackTram = segments[1];
                }
                var maTram = payload.GetMaTram(fallbackTram);
                var nhietDo = payload.GetNhietDo();
                var doAm = payload.GetDoAm();
                var coMua = payload.GetCoMua();

                using var scope = _scopeFactory.CreateScope();
                var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

                var tram = await dbContext.TramIoTs.FindAsync(maTram);
                if (tram == null)
                {
                    tram = new TramIoT
                    {
                        MaTram = maTram,
                        TenTram = $"Trạm IoT {maTram}",
                        ViTri = "Chưa cập nhật vị trí",
                        NgayTao = DateTime.UtcNow
                    };
                    dbContext.TramIoTs.Add(tram);
                    await dbContext.SaveChangesAsync();
                    _logger.LogInformation("[CSDL] Khoi tao thong tin tram moi: {MaTram}", maTram);
                }

                var nhatKy = new NhatKyCamBien
                {
                    MaTram = maTram,
                    NhietDo = nhietDo,
                    DoAm = doAm,
                    CoMua = coMua,
                    ThoiGianDo = DateTime.UtcNow
                };

                dbContext.NhatKyCamBiens.Add(nhatKy);
                await dbContext.SaveChangesAsync();

                _logger.LogInformation("[CSDL] Luu du lieu thanh cong: Id={Id}, Tram={MaTram}, Nhiet do={NhietDo}C, Do am={DoAm}%, Co mua={CoMua}",
                    nhatKy.Id, maTram, nhietDo, doAm, coMua);
            }
            catch (Exception ex)
            {
                _logger.LogError("[CSDL] Loi luu du lieu: {Message}", ex.Message);
            }
        }

        public override async Task StopAsync(CancellationToken cancellationToken)
        {
            if (_mqttClient != null)
            {
                if (_mqttClient.IsConnected)
                {
                    await _mqttClient.DisconnectAsync(cancellationToken: cancellationToken);
                }
                _mqttClient.Dispose();
            }

            await base.StopAsync(cancellationToken);
        }
    }
}
