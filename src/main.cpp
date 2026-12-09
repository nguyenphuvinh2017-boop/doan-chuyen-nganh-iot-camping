#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>

// Dinh nghia chan ket noi
#define DHTPIN 15
#define DHTTYPE DHT22
#define RAIN_PIN 34

DHT dht(DHTPIN, DHTTYPE);

// Thong tin WiFi
const char* ssid = "Wokwi-GUEST";
const char* password = "";

// Thong tin MQTT Broker
const char* mqtt_server = "broker.hivemq.com";
const int mqtt_port = 1883;
const char* mqtt_topic = "outdoor_gear/campsite1/telemetry";
const char* station_id = "campsite1";

WiFiClient espClient;
PubSubClient client(espClient);

unsigned long previousMillis = 0;
bool isFirstRun = true;
const long interval = 2000; // Gui du lieu dinh ky moi 2 giay (dong bo phan hoi tuc thi)

void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("[WIFI] Dang ket noi mang: ");
  Serial.println(ssid);

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.print("[WIFI] Ket noi thanh cong. Dia chi IP: ");
  Serial.println(WiFi.localIP());
}

void reconnect() {
  while (!client.connected()) {
    Serial.print("[MQTT] Dang ket noi den broker...");
    String clientId = "ESP32_Tram1_" + String(random(0xffff), HEX);

    if (client.connect(clientId.c_str())) {
      Serial.println(" Thanh cong.");
      Serial.print("[MQTT] Ma client: ");
      Serial.println(clientId);
      Serial.print("[MQTT] Chu de (Topic): ");
      Serial.println(mqtt_topic);
    } else {
      Serial.print(" That bai, ma loi=");
      Serial.print(client.state());
      Serial.println(". Thu lai sau 2 giay...");
      delay(2000);
    }
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n[HE THONG] Khoi dong tram quan trac vi khi hau...");

  dht.begin();
  pinMode(RAIN_PIN, INPUT);

  setup_wifi();
  client.setServer(mqtt_server, mqtt_port);
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    setup_wifi();
  }
  if (!client.connected()) {
    reconnect();
  }
  client.loop();

  unsigned long currentMillis = millis();
  if (isFirstRun || (currentMillis - previousMillis >= interval)) {
    isFirstRun = false;
    previousMillis = currentMillis;

    float t = dht.readTemperature();
    float h = dht.readHumidity();
    int rainVal = analogRead(RAIN_PIN);
    bool isRaining = (rainVal > 2000);

    if (isnan(t) || isnan(h)) {
      Serial.println("[BAO LOI] Khong doc duoc du lieu tu cam bien DHT22!");
      return;
    }

    // Dong goi chuoi JSON gui len Broker
    char payload[256];
    snprintf(payload, sizeof(payload),
             "{\"stationId\":\"%s\",\"temperature\":%.1f,\"humidity\":%.1f,\"isRaining\":%s}",
             station_id, t, h, isRaining ? "true" : "false");

    if (client.publish(mqtt_topic, payload)) {
      Serial.println("----------------------------------------");
      Serial.print("[GUI TIN] Chu de: ");
      Serial.println(mqtt_topic);
      Serial.print("[DU LIEU] Chuoi JSON: ");
      Serial.println(payload);
      Serial.printf("[CAM BIEN] Nhiet do: %.1f C | Do am: %.1f %% | Cam bien mua: %d (%s)\n",
                    t, h, rainVal, isRaining ? "Co mua" : "Khong mua");
    } else {
      Serial.println("[BAO LOI] Gui goi tin MQTT that bai!");
    }
  }
}
