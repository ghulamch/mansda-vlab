/**
 * Catalog and C++ simulation shims for ESP32 / Arduino libraries
 * supported in MANSDA VLab over Jobe Server (g++).
 */

export const SUPPORTED_LIBRARIES = [
  {
    id: 'ESP32Servo',
    name: 'ESP32Servo',
    header: 'ESP32Servo.h',
    aliases: ['Servo.h', 'ESP32Servo.h'],
    author: 'Kevin Harrington',
    category: 'Actuator',
    description: 'Mengontrol sudut Micro Servo (MG90S / SG90) di kanvas simulasi.',
    sampleInclude: '#include <ESP32Servo.h>',
  },
  {
    id: 'LiquidCrystal I2C',
    name: 'LiquidCrystal I2C',
    header: 'LiquidCrystal_I2C.h',
    aliases: ['LiquidCrystal_I2C.h', 'LiquidCrystal.h'],
    author: 'Frank de Brabander',
    category: 'Display',
    description: 'Menampilkan teks 16x2 / 20x4 ke modul LCD I2C maupun paralel di kanvas.',
    sampleInclude: '#include <LiquidCrystal_I2C.h>',
  },
  {
    id: 'DHT sensor library',
    name: 'DHT sensor library',
    header: 'DHT.h',
    aliases: ['DHT.h', 'DHTesp.h', 'Adafruit_Sensor.h'],
    author: 'Adafruit / beegee_tokyo',
    category: 'Sensor',
    description: 'Membaca suhu dan kelembaban simulasi DHT11 / DHT22.',
    sampleInclude: '#include <DHT.h>',
  },
  {
    id: 'Keypad',
    name: 'Keypad',
    header: 'Keypad.h',
    aliases: ['Keypad.h'],
    author: 'Mark Stanley, Alexander Brevig',
    category: 'Input',
    description: 'Membaca input tombol Keypad Matrix 4x4 dari antrean stdin/Serial.',
    sampleInclude: '#include <Keypad.h>',
  },
  {
    id: 'MFRC522',
    name: 'MFRC522',
    header: 'MFRC522.h',
    aliases: ['MFRC522.h'],
    author: 'GithubCommunity',
    category: 'RFID',
    description: 'Simulasi pembacaan kartu RFID MFRC522 via SPI.',
    sampleInclude: '#include <MFRC522.h>',
  },
  {
    id: 'NewPing',
    name: 'NewPing',
    header: 'NewPing.h',
    aliases: ['NewPing.h'],
    author: 'Tim Eckel',
    category: 'Sensor',
    description: 'Mengukur jarak sensor ultrasonik HC-SR04 dalam cm.',
    sampleInclude: '#include <NewPing.h>',
  },
  {
    id: 'Wire',
    name: 'Wire (I2C)',
    header: 'Wire.h',
    aliases: ['Wire.h'],
    author: 'ESP32 Core',
    category: 'Communication',
    description: 'Komunikasi bus I2C (SDA GPIO21, SCL GPIO22).',
    sampleInclude: '#include <Wire.h>',
  },
  {
    id: 'SPI',
    name: 'SPI',
    header: 'SPI.h',
    aliases: ['SPI.h'],
    author: 'ESP32 Core',
    category: 'Communication',
    description: 'Komunikasi bus SPI (MOSI, MISO, SCK, SS).',
    sampleInclude: '#include <SPI.h>',
  },
  {
    id: 'WiFi',
    name: 'WiFi (ESP32)',
    header: 'WiFi.h',
    aliases: ['WiFi.h'],
    author: 'ESP32 Core',
    category: 'Connectivity',
    description: 'Simulasi koneksi WiFi STA/AP dan IP Address lokal ESP32.',
    sampleInclude: '#include <WiFi.h>',
  },
  {
    id: 'BluetoothSerial',
    name: 'BluetoothSerial',
    header: 'BluetoothSerial.h',
    aliases: ['BluetoothSerial.h'],
    author: 'ESP32 Core',
    category: 'Connectivity',
    description: 'Simulasi komunikasi Bluetooth Classic SPP pada ESP32.',
    sampleInclude: '#include <BluetoothSerial.h>',
  },
];

const CORE_ARDUINO_PRELUDE = `#include <iostream>
#include <iomanip>
#include <sstream>
#include <string>
#include <cstring>
#include <cstdint>
#include <cstdarg>
#include <cstdio>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cstdlib>
#include <type_traits>

using std::isnan;
using std::isinf;

#define HIGH 1
#define LOW 0
#define INPUT 0
#define OUTPUT 1
#define INPUT_PULLUP 2
#define INPUT_PULLDOWN 3
#define LED_BUILTIN 2
#define BUILTIN_LED 2

#ifndef DEC
#define DEC 10
#define HEX 16
#define OCT 8
#define BIN 2
#endif

typedef uint8_t byte;
typedef bool boolean;
typedef uint16_t word;

enum {
  D2 = 2, D4 = 4, D5 = 5, D12 = 12, D13 = 13, D14 = 14, D15 = 15,
  D18 = 18, D19 = 19, D21 = 21, D22 = 22, D23 = 23, D25 = 25,
  D26 = 26, D27 = 27, D32 = 32, D33 = 33, D34 = 34, D35 = 35,
  SDA = 21, SCL = 22, MOSI = 23, MISO = 19, SCK = 18, SS = 5,
  A0 = 36, A3 = 39, A4 = 32, A5 = 33, A6 = 34, A7 = 35
};

class String : public std::string {
public:
  String() : std::string() {}
  String(const char* s) : std::string(s ? s : "") {}
  String(const std::string& s) : std::string(s) {}
  String(char c) : std::string(1, c) {}
  String(int v) : std::string(std::to_string(v)) {}
  String(long v) : std::string(std::to_string(v)) {}
  String(unsigned int v) : std::string(std::to_string(v)) {}
  String(unsigned long v) : std::string(std::to_string(v)) {}
  String(double v) {
    std::ostringstream oss;
    oss << v;
    assign(oss.str());
  }
  long toInt() const { return std::strtol(c_str(), nullptr, 10); }
  float toFloat() const { return std::strtof(c_str(), nullptr); }
  int indexOf(const std::string& sub, size_t from = 0) const {
    size_t pos = find(sub, from);
    return pos == std::string::npos ? -1 : static_cast<int>(pos);
  }
  String substring(size_t start, size_t end = std::string::npos) const {
    if (start >= size()) return String("");
    if (end == std::string::npos || end <= start) return String(substr(start));
    return String(substr(start, end - start));
  }
  void trim() {
    size_t s = find_first_not_of(" \\t\\r\\n");
    size_t e = find_last_not_of(" \\t\\r\\n");
    if (s == std::string::npos) { clear(); return; }
    assign(substr(s, e - s + 1));
  }
};

namespace _vlab {
  inline unsigned long millis_counter = 0;
  inline int pins[64] = {0};
  inline int event_count = 0;

  inline void emitPin(int pin, int val) {
    if (event_count < 240) {
      std::cout << "[[VLAB_PIN:" << pin << ":" << (val ? 1 : 0) << "]]";
      event_count++;
    }
  }
  inline void emitDelay(unsigned long ms) {
    if (event_count < 240) {
      std::cout << "[[VLAB_DELAY:" << ms << "]]";
      event_count++;
    }
  }
  inline void emitServo(int pin, int angle) {
    if (event_count < 240) {
      std::cout << "[[VLAB_SERVO:" << pin << ":" << angle << "]]";
      event_count++;
    }
  }
  inline void emitLcd(const std::string& line0, const std::string& line1) {
    if (event_count < 240) {
      auto sanitize = [](std::string s) {
        for (char& ch : s) {
          if (ch == ']' || ch == '[') ch = ' ';
        }
        return s;
      };
      std::cout << "[[VLAB_LCD:" << sanitize(line0) << "\\\\n" << sanitize(line1) << "]]";
      event_count++;
    }
  }
}

class _VLabSerial {
public:
  void begin(unsigned long) {}
  void end() {}
  operator bool() const { return true; }

  template <typename T>
  void print(const T& val) { std::cout << val; }

  template <typename T>
  void print(const T& val, int fmt) {
    if constexpr (std::is_floating_point_v<T>) {
      std::cout << std::fixed << std::setprecision(fmt) << val;
      std::cout.unsetf(std::ios_base::floatfield);
    } else if constexpr (std::is_integral_v<T>) {
      if (fmt == 16) std::cout << std::hex << static_cast<long>(val) << std::dec;
      else if (fmt == 8) std::cout << std::oct << static_cast<long>(val) << std::dec;
      else if (fmt == 2) {
        unsigned long u = static_cast<unsigned long>(val);
        if (u == 0) { std::cout << '0'; return; }
        std::string bits;
        while (u > 0) { bits.push_back((u & 1) ? '1' : '0'); u >>= 1; }
        std::reverse(bits.begin(), bits.end());
        std::cout << bits;
      } else {
        std::cout << val;
      }
    } else {
      std::cout << val;
    }
  }

  void println() { std::cout << std::endl; }
  template <typename T>
  void println(const T& val) { std::cout << val << std::endl; }
  template <typename T>
  void println(const T& val, int fmt) { print(val, fmt); std::cout << std::endl; }

  int printf(const char* fmt, ...) {
    char buf[1024];
    va_list args;
    va_start(args, fmt);
    int n = std::vsnprintf(buf, sizeof(buf), fmt, args);
    va_end(args);
    std::cout << buf;
    return n;
  }

  int available() {
    std::cin.peek();
    return std::cin.good() && std::cin.rdbuf()->in_avail() > 0 ? 1 : 0;
  }
  int read() {
    int c = std::cin.get();
    return c == EOF ? -1 : c;
  }
  String readString() {
    std::ostringstream oss;
    oss << std::cin.rdbuf();
    return String(oss.str());
  }
  String readStringUntil(char terminator) {
    std::string line;
    std::getline(std::cin, line, terminator);
    return String(line);
  }
};

static _VLabSerial Serial;

inline void pinMode(int, int) {}
inline void digitalWrite(int pin, int val) {
  if (pin >= 0 && pin < 64) _vlab::pins[pin] = val ? 1 : 0;
  _vlab::emitPin(pin, val);
}
inline int digitalRead(int pin) {
  return (pin >= 0 && pin < 64) ? _vlab::pins[pin] : 0;
}
inline void analogWrite(int pin, int val) {
  if (pin >= 0 && pin < 64) _vlab::pins[pin] = val > 0 ? 1 : 0;
  _vlab::emitPin(pin, val > 0 ? 1 : 0);
}
inline int analogRead(int) { return _VLAB_ADC_VAL; }
inline void tone(int pin, unsigned int, unsigned long = 0) {
  if (pin >= 0 && pin < 64) _vlab::pins[pin] = 1;
  _vlab::emitPin(pin, 1);
}
inline void noTone(int pin) {
  if (pin >= 0 && pin < 64) _vlab::pins[pin] = 0;
  _vlab::emitPin(pin, 0);
}
inline unsigned long pulseIn(int, uint8_t, unsigned long = 1000000UL) {
  return static_cast<unsigned long>(_VLAB_DIST_CM * 58UL);
}
inline unsigned long millis() { return _vlab::millis_counter; }
inline unsigned long micros() { return _vlab::millis_counter * 1000UL; }
inline void delay(unsigned long ms) {
  _vlab::millis_counter += ms;
  _vlab::emitDelay(ms);
}
inline void delayMicroseconds(unsigned int us) {
  _vlab::millis_counter += us / 1000UL;
}
inline long map(long x, long in_min, long in_max, long out_min, long out_max) {
  if (in_max == in_min) return out_min;
  return (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min;
}
template <typename T>
inline T constrain(T x, T a, T b) { return x < a ? a : (x > b ? b : x); }
inline long random(long maxVal) { return maxVal > 0 ? (std::rand() % maxVal) : 0; }
inline long random(long minVal, long maxVal) {
  return maxVal > minVal ? (minVal + std::rand() % (maxVal - minVal)) : minVal;
}
inline void randomSeed(unsigned long seed) { std::srand(static_cast<unsigned int>(seed)); }
`;

const LIB_SNIPPETS = {
  'Wire.h': `
class TwoWire {
public:
  void begin(int = -1, int = -1, uint32_t = 100000) {}
  void beginTransmission(uint8_t) {}
  size_t write(uint8_t) { return 1; }
  uint8_t endTransmission(bool = true) { return 0; }
  uint8_t requestFrom(uint8_t, uint8_t, bool = true) { return 0; }
  int available() { return 0; }
  int read() { return -1; }
};
static TwoWire Wire;
`,
  'SPI.h': `
struct SPISettings {
  SPISettings(uint32_t = 1000000, uint8_t = 1, uint8_t = 0) {}
};
class SPIClass {
public:
  void begin(int8_t = -1, int8_t = -1, int8_t = -1, int8_t = -1) {}
  void end() {}
  void beginTransaction(SPISettings) {}
  void endTransaction() {}
  uint8_t transfer(uint8_t data) { return data; }
};
static SPIClass SPI;
`,
  'ESP32Servo.h': `
class Servo {
  int _pin = -1;
  int _angle = 0;
public:
  int attach(int pin, int = 500, int = 2400) { _pin = pin; return 1; }
  void detach() { _pin = -1; }
  bool attached() const { return _pin >= 0; }
  void write(int value) {
    _angle = value <= 180 ? constrain(value, 0, 180) : map(constrain(value, 500, 2400), 500, 2400, 0, 180);
    if (_pin >= 0) _vlab::emitServo(_pin, _angle);
  }
  void writeMicroseconds(int us) {
    _angle = map(constrain(us, 500, 2400), 500, 2400, 0, 180);
    if (_pin >= 0) _vlab::emitServo(_pin, _angle);
  }
  int read() const { return _angle; }
};
`,
  'LiquidCrystal_I2C.h': `
class _VLabLcdBase {
protected:
  uint8_t _cols = 16;
  uint8_t _rows = 2;
  uint8_t _col = 0;
  uint8_t _row = 0;
  std::string _buf[4];
  void _resetBuf() {
    for (int i = 0; i < 4; i++) _buf[i] = std::string(_cols, ' ');
  }
  void _flush() {
    _vlab::emitLcd(_buf[0], _buf[1]);
  }
public:
  void begin(uint8_t cols = 16, uint8_t rows = 2) {
    _cols = cols > 40 ? 40 : cols;
    _rows = rows > 4 ? 4 : rows;
    _resetBuf();
    _flush();
  }
  void init() { begin(_cols, _rows); }
  void backlight() {}
  void noBacklight() {}
  void display() {}
  void noDisplay() {}
  void clear() { _resetBuf(); _col = 0; _row = 0; _flush(); }
  void home() { _col = 0; _row = 0; }
  void setCursor(uint8_t col, uint8_t row) {
    _col = col < _cols ? col : _cols - 1;
    _row = row < _rows ? row : _rows - 1;
  }
  size_t write(uint8_t ch) {
    if (_row < _rows && _col < _cols) {
      _buf[_row][_col++] = static_cast<char>(ch);
      _flush();
    }
    return 1;
  }
  template <typename T>
  size_t print(const T& val) {
    std::ostringstream oss;
    oss << val;
    std::string s = oss.str();
    for (char ch : s) {
      if (_col >= _cols) break;
      _buf[_row][_col++] = ch;
    }
    _flush();
    return s.size();
  }
  template <typename T>
  size_t println(const T& val) {
    size_t n = print(val);
    if (_row + 1 < _rows) { _row++; _col = 0; }
    return n;
  }
  void createChar(uint8_t, uint8_t*) {}
};

class LiquidCrystal_I2C : public _VLabLcdBase {
public:
  LiquidCrystal_I2C(uint8_t, uint8_t cols = 16, uint8_t rows = 2) {
    _cols = cols;
    _rows = rows;
    _resetBuf();
  }
};

class LiquidCrystal : public _VLabLcdBase {
public:
  LiquidCrystal(uint8_t, uint8_t, uint8_t, uint8_t, uint8_t, uint8_t) {
    _resetBuf();
  }
};
`,
  'DHT.h': `
#ifndef DHT11
#define DHT11 11
#define DHT22 22
#define DHT21 21
#endif

struct sensors_event_t {
  float temperature = 28.5f;
  float relative_humidity = 62.0f;
};
struct sensor_t {
  char name[12] = "DHT";
};

class DHT {
  uint8_t _pin;
  uint8_t _type;
public:
  DHT(uint8_t pin, uint8_t type, uint8_t = 6) : _pin(pin), _type(type) {}
  void begin() {}
  float readTemperature(bool isFahrenheit = false, bool = false) {
    float t = _VLAB_DHT_TEMP;
    return isFahrenheit ? (t * 1.8f + 32.0f) : t;
  }
  float readHumidity(bool = false) {
    return _VLAB_DHT_HUM;
  }
  float computeHeatIndex(float temp, float hum, bool isFahrenheit = true) {
    float tC = isFahrenheit ? (temp - 32.0f) / 1.8f : temp;
    float hiC = tC + 0.05f * hum;
    return isFahrenheit ? (hiC * 1.8f + 32.0f) : hiC;
  }
};

struct TempAndHumidity {
  float temperature = _VLAB_DHT_TEMP;
  float humidity = _VLAB_DHT_HUM;
};

class DHTesp {
public:
  enum DHT_MODEL_t { AUTO_DETECT, DHT11, DHT22, AM2302, RHT03 };
  void setup(uint8_t, DHT_MODEL_t = AUTO_DETECT) {}
  float getTemperature() { return _VLAB_DHT_TEMP; }
  float getHumidity() { return _VLAB_DHT_HUM; }
  TempAndHumidity getTempAndHumidity() { return TempAndHumidity{}; }
  const char* getStatusString() { return "OK"; }
};
`,
  'Keypad.h': `
#define makeKeymap(x) ((char*)(x))
const char NO_KEY = '\\0';
enum KeyState { IDLE, PRESSED, HOLD, RELEASED };

class Keypad {
  std::string _keys;
public:
  Keypad(char* userKeymap, byte*, byte*, byte rows, byte cols) {
    if (userKeymap) _keys.assign(userKeymap, rows * cols);
  }
  void setDebounceTime(unsigned int) {}
  void setHoldTime(unsigned int) {}
  char getKey() {
    while (std::cin.peek() != EOF) {
      int c = std::cin.get();
      if (c == EOF) break;
      char ch = static_cast<char>(c);
      if (_keys.find(ch) != std::string::npos) return ch;
    }
    return NO_KEY;
  }
  char waitForKey() {
    char k = getKey();
    return k == NO_KEY ? '#' : k;
  }
};
`,
  'MFRC522.h': `
class MFRC522 {
  int _checks = 0;
public:
  struct Uid {
    byte size = 4;
    byte uidByte[10] = {0xDE, 0xAD, 0xBE, 0xEF, 0, 0, 0, 0, 0, 0};
    byte sak = 0x08;
  } uid;

  MFRC522(byte = 5, byte = 22) {}
  void PCD_Init() {}
  void PCD_DumpVersionToSerial() {
    Serial.println("Firmware Version: 0x92 = v2.0 (Simulasi MFRC522)");
  }
  bool PICC_IsNewCardPresent() {
    return _VLAB_RFID_PRESENT && (_checks++ == 0);
  }
  bool PICC_ReadCardSerial() {
    uid.size = 4;
    uid.uidByte[0] = _VLAB_UID_0;
    uid.uidByte[1] = _VLAB_UID_1;
    uid.uidByte[2] = _VLAB_UID_2;
    uid.uidByte[3] = _VLAB_UID_3;
    return true;
  }
  void PICC_HaltA() {}
  void PCD_StopCrypto1() {}
};
`,
  'NewPing.h': `
class NewPing {
  unsigned int _maxCm;
public:
  NewPing(uint8_t, uint8_t, unsigned int max_cm_distance = 400) : _maxCm(max_cm_distance) {}
  unsigned int ping_cm() {
    unsigned int d = static_cast<unsigned int>(_VLAB_DIST_CM);
    return _maxCm < d ? _maxCm : d;
  }
  unsigned int ping_in() { return ping_cm() / 2; }
  unsigned long ping() { return ping_cm() * 58UL; }
  unsigned long ping_median(uint8_t = 5) { return ping(); }
};
`,
  'WiFi.h': `
#define WL_CONNECTED 3
#define WL_DISCONNECTED 6
#define WIFI_STA 1
#define WIFI_AP 2
#define WIFI_AP_STA 3

class IPAddress {
  uint8_t _oct[4];
public:
  IPAddress(uint8_t a = 192, uint8_t b = 168, uint8_t c = 1, uint8_t d = 105)
    : _oct{a, b, c, d} {}
  String toString() const {
    return String(std::to_string(_oct[0]) + "." + std::to_string(_oct[1]) + "." +
                  std::to_string(_oct[2]) + "." + std::to_string(_oct[3]));
  }
  friend std::ostream& operator<<(std::ostream& os, const IPAddress& ip) {
    os << ip.toString();
    return os;
  }
};

class WiFiClass {
  int _status = WL_DISCONNECTED;
public:
  void mode(int) {}
  int begin(const char*, const char* = "") {
    _status = WL_CONNECTED;
    return _status;
  }
  int status() const { return _status; }
  IPAddress localIP() const { return IPAddress(192, 168, 1, 105); }
  long RSSI() const { return -58; }
  String macAddress() const { return String("24:6F:28:AB:CD:EF"); }
  void disconnect(bool = false) { _status = WL_DISCONNECTED; }
};
static WiFiClass WiFi;
`,
  'BluetoothSerial.h': `
class BluetoothSerial : public _VLabSerial {
public:
  bool begin(const String& = "ESP32_BT") { return true; }
  bool hasClient() { return true; }
};
`,
};

const ALIAS_TO_CANONICAL = {
  'arduino.h': null,
  'wire.h': 'Wire.h',
  'spi.h': 'SPI.h',
  'esp32servo.h': 'ESP32Servo.h',
  'servo.h': 'ESP32Servo.h',
  'liquidcrystal_i2c.h': 'LiquidCrystal_I2C.h',
  'liquidcrystal.h': 'LiquidCrystal_I2C.h',
  'dht.h': 'DHT.h',
  'dhtesp.h': 'DHT.h',
  'adafruit_sensor.h': 'DHT.h',
  'keypad.h': 'Keypad.h',
  'mfrc522.h': 'MFRC522.h',
  'newping.h': 'NewPing.h',
  'wifi.h': 'WiFi.h',
  'bluetoothserial.h': 'BluetoothSerial.h',
};

export function resolveLibraryPrelude(userCode, sensorValues = {}) {
  const needed = new Set();
  const includeRegex = /^\s*#\s*include\s*[<"]([^>"]+)[>"]\s*$/gm;
  let match;

  while ((match = includeRegex.exec(userCode)) !== null) {
    const key = match[1].trim().toLowerCase();
    if (key in ALIAS_TO_CANONICAL && ALIAS_TO_CANONICAL[key]) {
      needed.add(ALIAS_TO_CANONICAL[key]);
    }
  }

  // Replace recognized Arduino/ESP32 #include lines with blank lines to keep line numbers 1:1
  const sanitizedUserCode = userCode.replace(includeRegex, (full, headerName) => {
    const key = String(headerName).trim().toLowerCase();
    return key in ALIAS_TO_CANONICAL ? '' : full;
  });

  const dhtTemp = Number.isFinite(Number(sensorValues.dhtTemp))
    ? Number(sensorValues.dhtTemp)
    : 28.0;
  const dhtHum = Number.isFinite(Number(sensorValues.dhtHum))
    ? Number(sensorValues.dhtHum)
    : 62.0;
  const distCm = Number.isFinite(Number(sensorValues.distanceCm))
    ? Math.max(2, Math.min(400, Math.round(Number(sensorValues.distanceCm))))
    : 42;
  const adcVal = Number.isFinite(Number(sensorValues.analogVal))
    ? Math.max(0, Math.min(4095, Math.round(Number(sensorValues.analogVal))))
    : 2048;
  const rfidPresent = sensorValues.rfidPresent === false ? 0 : 1;
  const uidParts = String(sensorValues.rfidUid || 'DE AD BE EF')
    .trim()
    .split(/[\s:,-]+/)
    .slice(0, 4)
    .map((h) => {
      const parsed = parseInt(h, 16);
      return Number.isFinite(parsed) ? parsed & 0xff : 0xde;
    });
  while (uidParts.length < 4) uidParts.push(0xab);

  const sensorMacros = `
#define _VLAB_DHT_TEMP ${dhtTemp.toFixed(1)}f
#define _VLAB_DHT_HUM ${dhtHum.toFixed(1)}f
#define _VLAB_DIST_CM ${distCm}
#define _VLAB_ADC_VAL ${adcVal}
#define _VLAB_RFID_PRESENT ${rfidPresent}
#define _VLAB_UID_0 0x${uidParts[0].toString(16)}
#define _VLAB_UID_1 0x${uidParts[1].toString(16)}
#define _VLAB_UID_2 0x${uidParts[2].toString(16)}
#define _VLAB_UID_3 0x${uidParts[3].toString(16)}
`;

  const pinInits = Object.entries(sensorValues.digitalPins || {})
    .map(([pin, val]) => {
      const pNum = parseInt(pin, 10);
      if (!Number.isFinite(pNum) || pNum < 0 || pNum >= 64) return '';
      return `_vlab::pins[${pNum}] = ${val ? 1 : 0};`;
    })
    .filter(Boolean)
    .join(' ');

  const parts = [sensorMacros, CORE_ARDUINO_PRELUDE];
  for (const libKey of needed) {
    if (LIB_SNIPPETS[libKey]) {
      parts.push(LIB_SNIPPETS[libKey]);
    }
  }

  return {
    prelude: parts.join('\n'),
    sanitizedUserCode,
    pinInitStmt: pinInits,
  };
}
