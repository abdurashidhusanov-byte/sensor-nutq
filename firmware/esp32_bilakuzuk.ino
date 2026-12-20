/*
  SENSOR-NUTQ vibrotaktil bilakuzuk — ESP32 proshivkasi
  Bluetooth LE (Nordic UART Service) orqali brauzerdan buyruq qabul qiladi.

  Buyruqlar (1 belgi + kuch 1..3):
    G1..G3  — "to'g'ri" mukofot tebranishi (3 marta)
    T1..T3  — "qayta urin" (1 ta yumshoq)
    K1..K3  — qisqa tik (taymer)
    1 / 0   — uzluksiz tebranish yoqish / o'chirish (jarangli tovush)

  Ulanish: GPIO 25 va GPIO 26 -> 1 kOm -> 2N2222 bazasi; motor kollektor va 3.3V orasida,
           motorga parallel 1N4148 diod (teskari). Emitter -> GND.
  Arduino IDE: Board "ESP32 Dev Module", kutubxona: ESP32 core (BLEDevice ichida).
*/
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

#define MOTOR_A 25
#define MOTOR_B 26
#define LED_PIN 2
#define SERVICE_UUID "6e400001-b5a3-f393-e0a9-e50e24dcca9e"
#define RX_UUID      "6e400002-b5a3-f393-e0a9-e50e24dcca9e"
#define TX_UUID      "6e400003-b5a3-f393-e0a9-e50e24dcca9e"

const int PWM_FREQ = 200, PWM_RES = 8;
const int LEVELS[4] = {0, 120, 190, 255};
volatile bool connected = false;
String queue = "";
bool continuous = false;

void motors(int duty) {
  ledcWrite(MOTOR_A, duty);
  ledcWrite(MOTOR_B, duty);
  digitalWrite(LED_PIN, duty > 0);
}
void pulse(int duty, int onMs, int offMs) { motors(duty); delay(onMs); motors(0); delay(offMs); }

class ServerCB : public BLEServerCallbacks {
  void onConnect(BLEServer *s) override { connected = true; }
  void onDisconnect(BLEServer *s) override { connected = false; continuous = false; motors(0); BLEDevice::startAdvertising(); }
};
class RxCB : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override { queue += String(c->getValue().c_str()); }
};

void setup() {
  pinMode(LED_PIN, OUTPUT);
  ledcAttach(MOTOR_A, PWM_FREQ, PWM_RES);   // ESP32 core 3.x
  ledcAttach(MOTOR_B, PWM_FREQ, PWM_RES);
  motors(0);
  BLEDevice::init("SensorNutq-Band");
  BLEServer *srv = BLEDevice::createServer();
  srv->setCallbacks(new ServerCB());
  BLEService *svc = srv->createService(SERVICE_UUID);
  BLECharacteristic *tx = svc->createCharacteristic(TX_UUID, BLECharacteristic::PROPERTY_NOTIFY);
  tx->addDescriptor(new BLE2902());
  BLECharacteristic *rx = svc->createCharacteristic(RX_UUID, BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR);
  rx->setCallbacks(new RxCB());
  svc->start();
  BLEAdvertising *adv = BLEDevice::getAdvertising();
  adv->addServiceUUID(SERVICE_UUID);
  BLEDevice::startAdvertising();
  pulse(LEVELS[2], 150, 100); pulse(LEVELS[2], 150, 0);  // yoqilganini bildirish
}

void loop() {
  while (queue.length()) {
    char c = queue[0];
    int lvl = 2;
    if (queue.length() > 1 && queue[1] >= '1' && queue[1] <= '3') { lvl = queue[1] - '0'; queue.remove(0, 2); }
    else queue.remove(0, 1);
    int d = LEVELS[lvl];
    switch (c) {
      case 'G': for (int i = 0; i < 3; i++) pulse(d, 70 + lvl * 30, 60); break;
      case 'T': pulse(d * 3 / 4, 80 + lvl * 30, 0); break;
      case 'K': pulse(d, 20 + lvl * 8, 0); break;
      case '1': continuous = true; break;
      case '0': continuous = false; motors(0); break;
    }
  }
  if (continuous) motors(LEVELS[2]);
  delay(5);
}
