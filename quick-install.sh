#!/bin/bash
set -euo pipefail

if [ ! -f .env ]; then
    echo ".env file not found! Please read the README for installation instructions!"
    exit 1
fi
export $(grep -v '^#' .env | xargs)

touch build.log

# Build the OTA support firmware
cd ./ota-firmware
echo "Building OTA support firmware..."
pio run &> build.log
dd if=./.pio/build/esp12e/firmware.bin of=lstage.bin bs=4096 skip=1 >/dev/null 2>&1
cat header.bin lstage.bin > ../SDP_upload_me.bin 
rm lstage.bin
cd ../

echo ""
echo "Firmware build complete. SDP_upload_me.bin is ready."
echo "You now need to upload this file to your device. It will take a few seconds. Once its done it will display the devices IP address. It would be printed in green. Enter it below"

while true; do
    read -rp "Device IP address: " DEVICE_IP
    if [[ -n "$DEVICE_IP" ]] && ping -c 1 -W 2 "$DEVICE_IP" >/dev/null 2>&1; then
        break
    fi
    echo "Device IP is blank or unreachable. Try again."
done

# Upload the actual firmware 
cd remote-render-firmware
pio run -t buildfs #&>> build.log
pio run -t uploadfs --upload-port "$DEVICE_IP" #&>> build.log

echo "Waiting for device to go offline..."
while ping -c 1 -W 2 "$DEVICE_IP" >/dev/null 2>&1; do
    sleep 2
done

echo "Device is offline. Waiting for it to come back online..."
until ping -c 1 -W 2 "$DEVICE_IP" >/dev/null 2>&1; do
    sleep 2
done

echo "Device is back online. Uploading firmware..."
pio run -t upload --upload-port "$DEVICE_IP" #&>> build.log
echo "Firmware upload complete. Check build.log for details."
cd ../