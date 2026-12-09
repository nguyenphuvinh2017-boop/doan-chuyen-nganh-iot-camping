"""
Mô phỏng trạm IoT ESP32 gửi dữ liệu vi khí hậu lên HiveMQ Broker
Đề tài: Hệ thống web cho thuê thiết bị dã ngoại tích hợp IoT
"""
import time
import json
import random
import paho.mqtt.client as mqtt

BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "outdoor_gear/campsite1/telemetry"
STATION_ID = "campsite1"

def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print(f"[MQTT] Ket noi thanh cong den {BROKER}:{PORT}")
        print(f"[MQTT] Topic: {TOPIC}")
        print("--------------------------------------------------")
    else:
        print(f"[MQTT] Ket noi that bai, ma loi: {rc}")

client = mqtt.Client()
client.on_connect = on_connect

print("[HE THONG] Khoi dong trinh gia lap Tram IoT ESP32...")
try:
    client.connect(BROKER, PORT, 60)
    client.loop_start()

    base_temp = 27.5
    base_hum = 65.0

    while True:
        # Mo phong bien thien nhe cua thoi tiet
        temp = round(base_temp + random.uniform(-1.5, 1.5), 1)
        hum = round(base_hum + random.uniform(-3.0, 3.0), 1)
        is_raining = random.random() < 0.15 # 15% xac suat co mua

        payload = {
            "stationId": STATION_ID,
            "temperature": temp,
            "humidity": hum,
            "isRaining": is_raining,
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%S")
        }

        json_str = json.dumps(payload)
        client.publish(TOPIC, json_str)
        print(f"[GUI TIN] Nhiet do: {temp}°C | Do am: {hum}% | Mua: {'Co mua' if is_raining else 'Khong mua'} -> Topic: {TOPIC}")
        
        time.sleep(3)

except KeyboardInterrupt:
    print("\n[DUNG] Da dung gia lap IoT.")
    client.loop_stop()
    client.disconnect()
except Exception as e:
    print(f"[LOI] {e}")
