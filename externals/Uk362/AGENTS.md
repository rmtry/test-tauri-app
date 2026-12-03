# AGENTS.md - Finnish Telex Support for UniKey

## Overview

This document documents the changes made to add **Finnish Telex** keyboard layout support to UniKey (version 3.62), enabling input of Ä, Ö, and Å characters using Finnish Telex encoding conventions.

## Key Changes Made

### 1. New File: `newkey/finnish_telex.cpp`

Created a new input method implementation for Finnish Telex with the following features:

#### Key Bindings
- **AW → Ä** (U+00E4 / U+00C4)
- **OW → Ö** (U+00D6)  
- **OO → Å** (U+00E5 / U+00C5)

#### Unicode Mapping Tables

Two 72-entry mapping tables were created:
- `UniVnFinnishL[]` - Lowercase mappings
- `UniVnFinnishH[]` - Uppercase mappings

Both tables include:
- Vietnamese tone marks (first 60 entries)
- Finnish special characters Ä, Ö, Å in the last 3 positions

#### Special Character Support

The implementation includes:
- **Double keys** for tone marks on vowels
- **Tone keys** for base vowel marking
- **Shortcut keys** (+, -, (, ), *, /) for macros
- **Breve marks** for Ä/Ö/Å characters
- **Word stops** and **soft separators**

#### Functions Implemented

1. **`BuildFinnishTelexMethod(CodeInfo *pTab)`**
   - Initializes the input method table
   - Sets hard separators (bit 25)
   - Clears letter mappings
   - Configures tone limits, word stops, double marks
   - Sets breve marks for Ä/Ö/Å
   - Configures macro keys

2. **`BuildFinnishTelexCodeTable(WORD charSet, CodeInfo *pTab)`**
   - Builds the conversion table from Finnish Telex input to Unicode output
   - Maps 'w' → Ä (0x00e4) and 'W' → Ä uppercase (0x00c4)
   - Maps second 'w' → Ö (0x00d6)
   - Maps 'o' → Å (0x00e5) and 'O' → Å uppercase (0x00c5)

3. **`InitFinnishTelexCharset()`**
   - Placeholder for charset initialization
   - Would be called to set up all necessary tables

## Data Structures

### Finnish Telex Unicode Mapping Tables (72 entries each)

```cpp
WORD UniVnFinnishL[][72]  // Lowercase mappings
WORD UniVnFinnishH[][72]  // Uppercase mappings
```

Each entry maps a Telex input sequence to its Unicode character.

### Arrays Used

- `VniFinnishDoubleKeys[]` - Tone mark keys for each vowel
- `VniFinnishToneKeys[]` - Base vowels for tone marking
- `VniFinnishShortcuts[]` - Macro shortcut keys
- `VniFinnishBreves[]` - Breve marks for Ä/Ö/Å
- `VniFinnishWordStops[]` - Word boundary characters
- `VniFinnishToneLimits[]` - Soft separators (tone limits)
- `VniFinnishDoubleChars[]` - Double character table (Ä, Ö, Å)
- `VniFinnishBK[]` - Backspace keys
- `VniFinnishBW[]` - Word break characters
- `VniFinnishBT[][6]` - Tone mark tables

## Integration Points

### Header File: `encode.h`

Added declaration:
```cpp
void BuildFinnishTelexMethod(CodeInfo *pTab);
```

This function should be called during input method initialization.

### Usage Pattern

To enable Finnish Telex support:

1. Call `BuildFinnishTelexMethod(pTab)` to initialize the method table
2. Call `BuildFinnishTelexCodeTable(charSet, pTab)` to build conversion tables
3. Register the new input method in the main input method selector

## Technical Notes

### Bit Flags Used

- **Bit 25 (0x2000000)**: Hard separator
- **Bit 14**: Tone mark indicator
- **Bit 22 (0x400000)**: Breve mark for Ä/Ö/Å
- **Bit 5**: Macro key indicator
- **Bit 26-28**: Double mark indicators

### Character Encoding

The implementation supports both Windows-1257 (Finnish) and Unicode mappings, with proper handling of case conversions.

## Build Instructions

To build UniKey with Finnish Telex support:

1. Open `newkey\newkey.sln` in Visual C++.NET
2. Ensure `finnish_telex.cpp` is included in the project
3. Build with "Win32 Release" or "Win 32 Unicode Release" configuration
4. The new input method will be available in UniKey's language selector

## License

This code is part of the UniKey project and is released under the GNU General Public License v2.
