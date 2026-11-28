

# Load wifi credentials from .env 
export $(grep -v '^#' .env | xargs)

echo "WiFi SSID: $WIFI_SSID"

SSID=$(grep '^WIFI_SSID=' .env | cut -d '=' -f2-)
PASSWORD=$(grep '^WIFI_PASSWORD=' .env | cut -d '=' -f2-)

sed -i -E \
  -e 's|^[[:space:]]*const char \*ssid = "[^"]*";|  const char *ssid = "'"$SSID"'";|' \
  -e 's|^[[:space:]]*const char \*password = "[^"]*";|  const char *password = "'"$PASSWORD"'";|' \
  ./src/main.cpp

pio run

dd if=./.pio/build/esp12e/firmware.bin of=lstage.bin bs=4096 skip=1
cat header.bin lstage.bin > SDP_upload_me.bin
rm lstage.bin