namespace DoAn_IoT.Backend.Configuration
{
    public class CauHinhMqtt
    {
        public string Broker { get; set; } = "broker.hivemq.com";
        public int Port { get; set; } = 1883;
        public string ClientId { get; set; } = "DoAn_Backend_Consumer";
        public string Topic { get; set; } = "outdoor_gear/+/telemetry";
    }
}
