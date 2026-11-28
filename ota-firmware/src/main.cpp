#include <Arduino.h>
#include <ArduinoOTA.h>
#include <TFT_eSPI.h>

bool connect_to_wifi();
void display_wifi_status(char *ipaddr);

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
  const char *ssid = "wifi";
  const char *password = "pass";

  Serial.println(("Connecting to: " + String()).c_str());

  WiFi.begin(ssid, password);
  int attempt = 0;
  while (WiFi.status() != WL_CONNECTED && attempt < 20)
  {
    delay(500);
    attempt++;
  }

  if (WiFi.status() == WL_CONNECTED)
  {
    Serial.println("Connected successfully!");
    Serial.println(("IP: " + WiFi.localIP().toString()).c_str());
    display_wifi_status((char *)WiFi.localIP().toString().c_str());
    return true;
  }

  Serial.println("Connection failed: " + String(WiFi.status()));
  WiFi.disconnect();
  return false;
}

void display_wifi_status(char *ipaddr)
{
  tft.init();
  tft.setRotation(0);
  tft.fillScreen(TFT_BLACK);

  pinMode(BL_PIN, OUTPUT);
  analogWriteRange(1023);
  analogWrite(BL_PIN, 600);

  tft.setTextColor(TFT_WHITE, TFT_BLACK);
  tft.setTextSize(1);
  tft.setCursor(0, 0);
  tft.println("IP Address:");
  tft.println(ipaddr);
}

void loop()
{
  ArduinoOTA.handle();
}
