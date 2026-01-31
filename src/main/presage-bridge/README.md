# Presage SDK Integration

This directory contains the native Node.js addon that bridges the Presage SmartSpectra C++ SDK with the Electron application.

## Files

- `presage-wrapper.cpp` - C++ native addon code that interfaces with Presage SDK
- `presage-wrapper.ts` - TypeScript wrapper that loads and uses the native addon
- `binding.gyp` - node-gyp build configuration
- `INSTALL.md` - Detailed installation instructions for the Presage SDK

## Building the Native Addon

### Prerequisites

1. **Install Presage SDK** - See `INSTALL.md` for platform-specific instructions
2. **Install build tools**:
   ```bash
   npm install -g node-gyp
   ```

### Build Commands

From project root:
```bash
npm run build:addon
```

Or manually:
```bash
cd src/main/presage-bridge
node-gyp rebuild
```

### Clean Build

```bash
npm run rebuild:addon
```

## How It Works

1. **C++ Layer** (`presage-wrapper.cpp`):
   - Uses node-addon-api to create a Node.js addon
   - Initializes Presage SmartSpectra container
   - Sets up callbacks for vitals metrics
   - Runs container in separate thread

2. **TypeScript Layer** (`presage-wrapper.ts`):
   - Loads the compiled `.node` addon
   - Provides TypeScript interface
   - Handles callbacks and error handling
   - Exposes simple API: `start()`, `stop()`, `onMetrics()`

3. **Integration**:
   - Used by `src/main/ipc-handlers.ts` in Electron main process
   - Metrics sent to renderer via IPC
   - React components display real-time data

## API Usage

```typescript
import { PresageBridge } from './presage-bridge/presage-wrapper';

const bridge = new PresageBridge(apiKey);

bridge.onMetrics((metrics) => {
  console.log(`HR: ${metrics.heartRate} BPM, BR: ${metrics.breathingRate} RPM`);
});

await bridge.start();
// ... monitoring ...
await bridge.stop();
```

## Platform Support

- ✅ **Ubuntu 22.04 / Linux Mint 21** - Official PPA package available
- ⚠️ **macOS** - Contact Presage support (package planned)
- ⚠️ **Windows** - Contact Presage support

## Troubleshooting

See `INSTALL.md` for detailed troubleshooting steps.

## References

- [Presage C++ SDK Docs](https://docs.physiology.presagetech.com/cpp/index.html)
- [node-addon-api Documentation](https://github.com/nodejs/node-addon-api)
