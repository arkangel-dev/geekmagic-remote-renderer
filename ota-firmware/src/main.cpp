#include <Arduino.h>
#include <ArduinoOTA.h>
#include <TFT_eSPI.h>

bool connect_to_wifi();
void display_wifi_status(const char *ipaddr);

#define BL_PIN 5 // Backlight pin

TFT_eSPI tft = TFT_eSPI();

void setup()
{

  Serial.begin(115200);
  Serial.println();

  connect_to_wifi();
  Serial.println("Serial started\n");

  ArduinoOTA.setHostname("geekmagic-stub");
  ArduinoOTA.onStart([]()
                     { Serial.println("OTA Start"); });

  ArduinoOTA.onEnd([]()
                   { Serial.println("OTA End"); });

  ArduinoOTA.onError([](ota_error_t error)
                     { Serial.printf("Error[%u]\n", error); });

  ArduinoOTA.begin();

  tft.println("Stub ready...");
  tft.println("Waiting for OTA update...");
}

bool connect_to_wifi()
{
  const char *ssid = WIFI_SSID;
  const char *password = WIFI_PASSWORD;

  Serial.println(("Connecting to: " + String(ssid)).c_str());

  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  int attempt = 0;
  while (WiFi.status() != WL_CONNECTED && attempt < 20)
  {
    delay(500);
    attempt++;
  }

  String ipAddress;
  if (WiFi.status() == WL_CONNECTED)
  {
    Serial.println("Connected successfully!");
    ipAddress = WiFi.localIP().toString();
    Serial.println(("IP: " + ipAddress).c_str());
  }
  else
  {
    Serial.println("Connection failed: " + String(WiFi.status()));
    WiFi.disconnect();
    WiFi.mode(WIFI_AP);

    const char *fallbackSsid = "geekmagic-stub";
    if (!WiFi.softAP(fallbackSsid))
    {
      Serial.println("Failed to start open WiFi access point");
      return false;
    }

    ipAddress = WiFi.softAPIP().toString();
    Serial.println(("Broadcasting open WiFi network: " + String(fallbackSsid)).c_str());
    Serial.println(("IP: " + ipAddress).c_str());
  }

  display_wifi_status(ipAddress.c_str());
  return true;
}

void display_wifi_status(const char *ipaddr)
{
  tft.init();
  tft.setRotation(0);
  tft.fillScreen(TFT_BLACK);

  pinMode(BL_PIN, OUTPUT);
  analogWriteRange(1023);
  analogWrite(BL_PIN, 600);

  tft.setTextColor(TFT_WHITE, TFT_BLACK);
  tft.setTextFont(2);
  tft.setTextSize(0.5);
  tft.setCursor(0, 0);
  tft.println("IP Address:");

  tft.setTextColor(TFT_GREEN, TFT_BLACK);
  tft.println(ipaddr);
  tft.setTextColor(TFT_WHITE, TFT_BLACK);
}

void loop()
{
  ArduinoOTA.handle();
}
