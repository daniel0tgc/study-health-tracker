# Study Health Tracker

A desktop application that helps students study and stay focused by using the Presage SDK to track heart and breathing levels, with dynamic voice feedback via ElevenLabs.

## Features

- **Simple Toggle Interface**: One button to start/stop monitoring
- **Real-time Vitals Tracking**: Heart rate (BPM) and breathing rate (RPM) via Presage SDK
- **Dynamic Analysis**: AI-powered conclusions based on vitals patterns
- **Voice Feedback**: ElevenLabs text-to-speech for natural voice interventions
- **Session History**: SQLite database stores all session data
- **Session Summary**: View insights and stats after each session

## Prerequisites

- Node.js 18+ and npm
- Presage API key from [physiology.presagetech.com](https://physiology.presagetech.com)
- ElevenLabs API key from [elevenlabs.io](https://elevenlabs.io)
- Webcam access for vitals monitoring

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Install Presage SmartSpectra C++ SDK

**For Ubuntu/Linux:**
```bash
# Install prerequisites
sudo apt update
sudo apt install -y build-essential git lsb-release libcurl4-openssl-dev libssl-dev pkg-config libv4l-dev libgles2-mesa-dev libunwind-dev gpg curl

# Install CMake 3.27.0+
curl -L -o cmake-3.27.0-linux-x86_64.sh https://github.com/Kitware/CMake/releases/download/v3.27.0/cmake-3.27.0-linux-x86_64.sh
chmod +x cmake-3.27.0-linux-x86_64.sh
sudo ./cmake-3.27.0-linux-x86_64.sh --skip-license --prefix=/usr/local

# Add Presage repository
curl -s "https://presage-security.github.io/PPA/KEY.gpg" | gpg --dearmor | sudo tee /etc/apt/trusted.gpg.d/presage-technologies.gpg >/dev/null
sudo curl -s --compressed -o /etc/apt/sources.list.d/presage-technologies.list "https://presage-security.github.io/PPA/presage-technologies.list"

# Install SDK
sudo apt update
sudo apt install libsmartspectra-dev
```

**For macOS:**
Official packages are not yet available. Contact Presage support at support@presagetech.com for macOS installation options.

**For Windows:**
Contact Presage support at support@presagetech.com.

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```bash
# Presage API Configuration
# Get your API key from https://physiology.presagetech.com
PRESAGE_API_KEY=your_presage_api_key_here

# ElevenLabs API Configuration
ELEVENLABS_API_KEY=sk_d38dacefd5981ba30d9bf66e6b291c5ab4aeb3ef12246bfe
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
```

**Note:** Replace `your_presage_api_key_here` with your actual Presage API key from [physiology.presagetech.com](https://physiology.presagetech.com)

### 4. Build Native Addon

After installing the Presage SDK, build the native Node.js addon:

```bash
npm run build:addon
```

If you need to rebuild from scratch:
```bash
npm run rebuild:addon
```

### 5. Build the Application

```bash
npm run build
```

Or for development:
```bash
npm run build:dev
```

### 6. Run the Application

```bash
npm start
```

Or for development with auto-rebuild:
```bash
npm run dev
```

## Development

```bash
# Build and run
npm run dev

# Build only
npm run build

# Build main process only
npm run build:main

# Build renderer only
npm run build:renderer
```

## Usage

1. **Start Monitoring**: Click the green play button to begin tracking your vitals
2. **View Real-time Data**: Heart rate and breathing rate are displayed in real-time
3. **Receive Feedback**: The app analyzes your vitals and provides voice feedback every 30-60 seconds
4. **Stop Monitoring**: Click the red stop button to end the session
5. **Review Summary**: View session statistics and insights

## Project Structure

```
study-health-tracker/
├── src/
│   ├── main/                 # Electron main process
│   │   ├── main.ts          # Main entry point
│   │   ├── preload.ts       # Preload script
│   │   ├── ipc-handlers.ts  # IPC communication
│   │   └── presage-bridge/  # Presage SDK wrapper
│   ├── renderer/            # React frontend
│   │   ├── components/      # UI components
│   │   ├── hooks/           # React hooks
│   │   ├── services/        # Business logic
│   │   └── store/            # Zustand state
│   └── database/            # SQLite database
├── dist/                     # Build output
└── package.json
```

## Presage SDK Integration

The app uses the **real Presage SmartSpectra C++ SDK** via a native Node.js addon.

### Architecture

- **C++ Native Addon** (`src/main/presage-bridge/presage-wrapper.cpp`) - Interfaces directly with Presage SDK
- **TypeScript Wrapper** (`src/main/presage-bridge/presage-wrapper.ts`) - Provides TypeScript interface
- **Build System** (`binding.gyp`) - node-gyp configuration for compiling the addon

### Building the Addon

The native addon must be built after installing the Presage SDK:

```bash
npm run build:addon
```

The compiled addon will be at: `src/main/presage-bridge/build/Release/presage_wrapper.node`

### Troubleshooting

If the addon fails to build:
1. Verify Presage SDK is installed (see Installation section)
2. Check that CMake 3.27.0+ is installed
3. Verify library paths in `binding.gyp` match your system
4. On macOS, you may need to contact Presage support for SDK access

See `src/main/presage-bridge/INSTALL.md` for detailed installation and troubleshooting instructions.

## Configuration

### Alert Thresholds

- **Elevated Heart Rate**: Default 100 BPM (configurable in settings)
- **Irregular Breathing**: Default 0.3 coefficient of variation (configurable)

### Voice Settings

- Default ElevenLabs voice ID: `21m00Tcm4TlvDq8ikWAM`
- Can be changed in settings

## Building for Production

```bash
npm run package
```

This will create distributable packages in the `release/` directory for your platform.

## License

MIT
