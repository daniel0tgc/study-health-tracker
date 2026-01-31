# Installing Presage SmartSpectra C++ SDK

This guide will help you install the Presage SmartSpectra C++ SDK for use with this application.

## Ubuntu / Linux Mint

### 1. Install Prerequisites

```bash
sudo apt update
sudo apt install -y build-essential git lsb-release libcurl4-openssl-dev libssl-dev pkg-config libv4l-dev libgles2-mesa-dev libunwind-dev gpg curl
```

### 2. Install CMake 3.27.0 or newer

```bash
curl -L -o cmake-3.27.0-linux-x86_64.sh https://github.com/Kitware/CMake/releases/download/v3.27.0/cmake-3.27.0-linux-x86_64.sh
chmod +x cmake-3.27.0-linux-x86_64.sh
sudo ./cmake-3.27.0-linux-x86_64.sh --skip-license --prefix=/usr/local
```

### 3. Add Presage Repository

```bash
# Download GPG key
curl -s "https://presage-security.github.io/PPA/KEY.gpg" | gpg --dearmor | sudo tee /etc/apt/trusted.gpg.d/presage-technologies.gpg >/dev/null

# Add repository
sudo curl -s --compressed -o /etc/apt/sources.list.d/presage-technologies.list "https://presage-security.github.io/PPA/presage-technologies.list"
```

### 4. Install SmartSpectra SDK

```bash
sudo apt update
sudo apt install libsmartspectra-dev
```

## macOS

**Note:** Official macOS packages are planned but not yet available. Please contact Presage support at support@presagetech.com for macOS installation options.

Alternatively, you may need to:
1. Build the SDK from source
2. Use Docker/Linux container
3. Wait for official macOS package release

## Windows

**Note:** Windows support requires contacting Presage support at support@presagetech.com.

## Building the Native Addon

After installing the SDK, build the Node.js native addon:

```bash
# From project root
npm run build:addon

# Or manually:
cd src/main/presage-bridge
node-gyp rebuild
```

## Verifying Installation

1. Check that SDK libraries are available:
   ```bash
   # Linux
   ldconfig -p | grep smartspectra

   # macOS (if installed via Homebrew or custom path)
   ls /usr/local/lib/libsmartspectra*
   ```

2. Build the addon:
   ```bash
   npm run build:addon
   ```

3. If build succeeds, the addon should be at:
   - Linux: `src/main/presage-bridge/build/Release/presage_wrapper.node`
   - macOS: `src/main/presage-bridge/build/Release/presage_wrapper.node`

## Troubleshooting

### Build Errors

If you get "library not found" errors:
- Verify SDK is installed: `dpkg -l | grep smartspectra` (Linux)
- Check library paths in `binding.gyp`
- Ensure CMake 3.27.0+ is installed

### Runtime Errors

If the addon fails to load:
- Check that the `.node` file exists in `build/Release/`
- Verify API key is set in `.env` or settings
- Check camera permissions
- Ensure internet connection (for REST API mode)

## Getting Your API Key

1. Visit https://physiology.presagetech.com
2. Register for an account
3. Obtain your free API key
4. Add it to `.env` file:
   ```
   PRESAGE_API_KEY=your_key_here
   ```

## References

- [Presage C++ SDK Documentation](https://docs.physiology.presagetech.com/cpp/index.html)
- [Presage Support](mailto:support@presagetech.com)
