# Quick Setup Guide

## Step 1: Install Node.js Dependencies

```bash
npm install
```

This will install all required npm packages including:
- Electron
- React and UI libraries
- TypeScript
- Build tools
- Native addon dependencies (node-addon-api, node-gyp)

## Step 2: Install Presage SDK

### Ubuntu/Linux (Recommended)

Follow the commands in `src/main/presage-bridge/INSTALL.md` or run:

```bash
# Prerequisites
sudo apt update
sudo apt install -y build-essential git lsb-release libcurl4-openssl-dev libssl-dev pkg-config libv4l-dev libgles2-mesa-dev libunwind-dev gpg curl

# CMake 3.27.0+
curl -L -o cmake-3.27.0-linux-x86_64.sh https://github.com/Kitware/CMake/releases/download/v3.27.0/cmake-3.27.0-linux-x86_64.sh
chmod +x cmake-3.27.0-linux-x86_64.sh
sudo ./cmake-3.27.0-linux-x86_64.sh --skip-license --prefix=/usr/local

# Presage Repository
curl -s "https://presage-security.github.io/PPA/KEY.gpg" | gpg --dearmor | sudo tee /etc/apt/trusted.gpg.d/presage-technologies.gpg >/dev/null
sudo curl -s --compressed -o /etc/apt/sources.list.d/presage-technologies.list "https://presage-security.github.io/PPA/presage-technologies.list"

# Install SDK
sudo apt update
sudo apt install libsmartspectra-dev
```

### macOS

**Note:** Official macOS packages are not yet available. You have two options:

1. **Contact Presage Support**: Email support@presagetech.com for macOS SDK access
2. **Use Linux/Ubuntu**: Run the app in a Linux VM or Docker container

### Windows

Contact Presage support at support@presagetech.com for Windows SDK access.

## Step 3: Create .env File

Create a `.env` file in the project root:

```bash
# Presage API Key (get from https://physiology.presagetech.com)
PRESAGE_API_KEY=your_presage_api_key_here

# ElevenLabs API Key (already provided)
ELEVENLABS_API_KEY=sk_d38dacefd5981ba30d9bf66e6b291c5ab4aeb3ef12246bfe
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
```

**Important:** Replace `your_presage_api_key_here` with your actual API key from [physiology.presagetech.com](https://physiology.presagetech.com)

## Step 4: Build Native Addon

After installing the Presage SDK, build the native Node.js addon:

```bash
npm run build:addon
```

This compiles the C++ code that interfaces with the Presage SDK.

**Expected output:**
- Success: Addon built at `src/main/presage-bridge/build/Release/presage_wrapper.node`
- Error: Check that SDK is installed and paths are correct

## Step 5: Build Application

```bash
npm run build
```

Or for development:
```bash
npm run build:dev
```

## Step 6: Run Application

```bash
npm start
```

Or for development:
```bash
npm run dev
```

## Verification Checklist

- [ ] Node.js dependencies installed (`npm install`)
- [ ] Presage SDK installed (Ubuntu: `dpkg -l | grep smartspectra`)
- [ ] `.env` file created with API keys
- [ ] Native addon built (`npm run build:addon`)
- [ ] Application built (`npm run build`)
- [ ] App runs without errors (`npm start`)

## Troubleshooting

### "Native addon not found" Error

1. Verify Presage SDK is installed
2. Rebuild addon: `npm run rebuild:addon`
3. Check build output directory exists

### Build Errors

1. **"library not found"**: Verify SDK installation
2. **CMake errors**: Ensure CMake 3.27.0+ is installed
3. **Permission errors**: May need `sudo` for SDK installation

### Runtime Errors

1. **"API key not configured"**: Check `.env` file exists and has correct key
2. **Camera access denied**: Grant camera permissions to the app
3. **Network errors**: Ensure internet connection (required for REST API mode)

## Getting Help

- Presage SDK Issues: support@presagetech.com
- Installation Docs: `src/main/presage-bridge/INSTALL.md`
- SDK Documentation: https://docs.physiology.presagetech.com/cpp/index.html
