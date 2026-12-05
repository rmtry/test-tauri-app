# Finnish Telex Input App

A simple Tauri application with Finnish Telex conversion.

## Features

- Type `AW` anywhere → becomes `Ä`
- Type `OW` anywhere → becomes `Ö`
- Type `OO` anywhere → becomes `Å`

## Usage

### As a Desktop App

1. Build the app:
   ```bash
   yarn tauri build
   ```

2. Run the executable:
   ```bash
   src-tauri/target/release/test-tauri-app.exe
   ```

### For System-Wide Keyboard Hook (like Uk362)

This app runs in its own window. For system-wide keyboard hook functionality (intercepting keystrokes in Notepad, Word, etc.), you would need:

1. **Option 1: Use a native Windows keyboard hook**
   - Create a C++ application using Windows API (SetWindowsHookEx)
   - This is how Uk362 works

2. **Option 2: Use this Tauri app as a reference**
   - The conversion logic is in `src-tauri/src/lib.rs`
   - You can port it to a native C++ application

## Conversion Logic

The Finnish Telex conversion follows these rules:
- `AW` → `Ä` (lowercase) / `Ä` (uppercase)
- `OW` → `Ö` (lowercase) / `Ö` (uppercase)  
- `OO` → `Å` (lowercase) / `Å` (uppercase)

## Building

```bash
# Development
yarn dev

# Build for release
yarn tauri build
```
