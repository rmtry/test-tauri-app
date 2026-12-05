# Finnish Telex Keyboard Hook

This project provides a system-wide keyboard hook that converts Finnish Telex input patterns in real-time across all applications.

## Supported Conversions

- `AW` → `Ä`, `aw` → `ä`
- `OW` → `Ö`, `ow` → `ö`  
- `OO` → `Å`, `oo` → `å`

## Installation & Usage

### Option 1: Node.js with keyboard-hook (Recommended)

```bash
cd src-tauri
npm install keyboard-hook

# Create hook script
cat > hooks/keyboard-hook.js << 'EOF'
const KeyboardHook = require('keyboard-hook');
const { convertPair } = require('./convert-pair');

const hook = new KeyboardHook({
  onKeyPress: (key) => {
    const converted = convertPair(key);
    if (converted) {
      return converted;
    }
    return key;
  }
});

hook.start();
EOF

# Run the hook
node hooks/keyboard-hook.js
```

### Option 2: AutoHotkey Script (Simplest)

Create `finnish-telex.ahk`:

```autohotkey
#NoEnv
#SingleInstance Force

SendWait, aw::ä
SendWait, Aw::Ä
SendWait, ow::ö
SendWait, Ow::Ö
SendWait, oo::å
SendWait, Oo::Å

return
```

Run with: `ahk.exe finnish-telex.ahk`

### Option 3: Windows DLL (Advanced)

Compile the C++ code in `finnish-telex-hook.cpp` using Visual Studio and load it from your Tauri app.

## Verification

Test by typing in Notepad or any text editor while the hook is running.
