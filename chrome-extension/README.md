# VeriVox Voice Shield: Chrome & Edge Extension (Manifest V3)

Real-time browser extension for **VeriVox** (`https://verivox.studio`) in the **Crimson Velocity** theme.

## Features
- **Live Microphone Recording**: Capture 4-second 16 kHz mono WAV audio directly inside the browser toolbar popup and run instant voice authenticity analysis.
- **Audio File Verification**: Upload any `.wav`, `.mp3`, `.flac`, `.m4a`, or `.ogg` file for immediate deepfake and replay detection.
- **8-Window LIME Attribution**: Visualizes the LIME temporal attribution grid and biometric signals (`F0 Jitter`, `Crest Factor`, `Energy Modulation`, `Spectral Score`) inside the toolbar popup.

## Installation (Developer Mode)
1. Download and unzip [`VeriVox-Extension.zip`](https://verivox.studio/VeriVox-Extension.zip) (or select this `chrome-extension/` folder).
2. Open `chrome://extensions` in Google Chrome or `edge://extensions` in Microsoft Edge.
3. Toggle **Developer mode** ON in the top-right corner.
4. Click **Load unpacked** and select the `chrome-extension` folder.
5. Pin **VeriVox Voice Shield** to your toolbar and click it to verify live voice or audio files.
