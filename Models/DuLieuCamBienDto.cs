using System.Text.Json.Serialization;

namespace DoAn_IoT.Backend.Models
{
    public class DuLieuCamBienDto
    {
        [JsonPropertyName("maTram")]
        public string? MaTram1 { get; set; }

        [JsonPropertyName("stationId")]
        public string? StationId { get; set; }

        [JsonPropertyName("nhietDo")]
        public decimal? NhietDo1 { get; set; }

        [JsonPropertyName("temp")]
        public decimal? Temp { get; set; }

        [JsonPropertyName("temperature")]
        public decimal? Temperature { get; set; }

        [JsonPropertyName("doAm")]
        public decimal? DoAm1 { get; set; }

        [JsonPropertyName("hum")]
        public decimal? Hum { get; set; }

        [JsonPropertyName("humidity")]
        public decimal? Humidity { get; set; }

        [JsonPropertyName("coMua")]
        public bool? CoMua1 { get; set; }

        [JsonPropertyName("rain")]
        public object? Rain { get; set; }

        [JsonPropertyName("isRain")]
        public bool? IsRain { get; set; }

        [JsonPropertyName("isRaining")]
        public bool? IsRaining { get; set; }

        public string GetMaTram(string fallback = "TRAM_01")
        {
            if (!string.IsNullOrWhiteSpace(MaTram1)) return MaTram1;
            if (!string.IsNullOrWhiteSpace(StationId)) return StationId;
            return fallback;
        }

        public decimal GetNhietDo()
        {
            return NhietDo1 ?? Temp ?? Temperature ?? 0;
        }

        public decimal GetDoAm()
        {
            return DoAm1 ?? Hum ?? Humidity ?? 0;
        }

        public bool GetCoMua()
        {
            if (CoMua1.HasValue) return CoMua1.Value;
            if (IsRain.HasValue) return IsRain.Value;
            if (IsRaining.HasValue) return IsRaining.Value;
            if (Rain != null)
            {
                if (Rain is bool b) return b;
                if (bool.TryParse(Rain.ToString(), out var parsedBool)) return parsedBool;
                if (int.TryParse(Rain.ToString(), out var parsedInt))
                {
                    return parsedInt == 1;
                }
            }
            return false;
        }
    }
}
