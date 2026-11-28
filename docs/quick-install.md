# Quick Install Guide
This guide will walk you through the steps to quickly install the GeekMagic Remote Renderer firmware on your ESP12F device. How it works is that we first install a minimal project that will have no littlefs dependencies, has wifi configuration pre-set and is ready to accept OTA updates over espota. Once that's done, the script will build and push the full firmware to the device along with the littlefs filesystem.

## Prerequisites
The scripts are currently written in bash and should be run in a Unix-like environment. Windows users can use a WSL or something. You also need to have PlatformIO installed to build the firmware.

### Fedora

On Fedora, you can install PlatformIO using the following command:

```bash
sudo dnf install python3-pip
pip3 install platformio
```

### Ubuntu

On Ubuntu, you can install PlatformIO using the following command:

```bash
sudo apt update
sudo apt install python3-pip
pip3 install platformio
```

### macOS

On macOS, you can install PlatformIO using the following command:

```bash
brew install python3
pip3 install platformio
```

## Installation
> **⚠️ Disclaimer:** I am not responsible for any damage to your device that may occur during the installation process. You might want to take a full 4MB backup of your device before proceeding. Just in case anything goes wrong.

1. Before running the script you should define the WiFi connection details. You can first copy the `.env.example` file to `.env` and then edit it with your WiFi credentials. It goes without saying that the WiFi network you configure should be the same one as the PC you are using to run the installation script.
2. Setup the known networks for the renderer firmware by copying the `known_networks.example.json` file to `known_networks.json` and then editing it with your network details.
3. Run `./quick_install.sh` to start the installation process.

4. Install the bootstrap firmware.
    - The script builds the minimal OTA firmware and places it in the project root as SDP_upload_me.bin.
    - Open the GeekMagic Display web interface and upload this firmware. The device will reboot afterward.
5. Wait for the device to become ready.
    - After rebooting, the display will indicate that it is ready to receive OTA updates. Its IP address will be displayed in green.
6. Complete the OTA installation.
    - Enter the displayed IP address when prompted by the installation script.
    - The script will upload the full firmware and LittleFS filesystem. Once complete, the device will reboot and start running the new firmware with your configured WiFi networks.