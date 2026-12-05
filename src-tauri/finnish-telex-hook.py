#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Finnish Telex Keyboard Hook - System-wide Windows implementation using pynput
Converts AW->Ä, OW->Ö, OO->Å in real-time as you type in any application.

Usage:
    pip install pynput
    python finnish-telex-hook.py

This hook intercepts keyboard input and converts Finnish Telex patterns.
"""

import pynput
from pynput.keyboard import Key, Listener
import time

# Finnish Telex mappings (lowercase)
TELEX_MAP = {
    'aw': 'ä',
    'ow': 'ö',
    'oo': 'å',
}


class FinnishTelexHook:
    """Keyboard hook that converts Finnish Telex patterns."""
    
    def __init__(self):
        self.last_key = None
        self.buffer = ""
    
    def on_press(self, key):
        """Handle key press events."""
        try:
            # Get the character from the key
            char = None
            if hasattr(key, 'char') and key.char:
                char = key.char
            
            if char:
                # Store the character in buffer
                self.buffer += char
                
                # Check if we have a 2-character sequence
                if len(self.buffer) >= 2:
                    pair = self.buffer[-2:].lower()
                    
                    if pair in TELEX_MAP:
                        # Convert and send to active window
                        converted = TELEX_MAP[pair]
                        
                        # Send the converted character to active window
                        self.send_to_active_window(converted)
                        
                        # Clear buffer and block original key
                        self.buffer = ""
                        return False
                    
                    # Not a Finnish Telex pattern, keep only the last char
                    self.buffer = self.buffer[-1]
                    
        except Exception as e:
            print(f"Error handling key press: {e}")
        
        return True
    
    def on_release(self, key):
        """Handle key release events."""
        try:
            # On release, clear the buffer to avoid double-conversion
            self.buffer = ""
        except Exception as e:
            print(f"Error handling key release: {e}")
        
        return True
    
    def send_to_active_window(self, char):
        """Send a character to the active window."""
        try:
            import ctypes
            
            # Get the foreground window
            hwnd = ctypes.windll.user32.GetForegroundWindow()
            
            # Send the character to the window (WM_CHAR)
            ctypes.windll.user32.SendMessageW(hwnd, 0x100, char, 0)
            
        except Exception as e:
            print(f"Error sending character: {e}")


def main():
    """Main function."""
    hook = FinnishTelexHook()
    
    print("Starting Finnish Telex Keyboard Hook...")
    print("Type AW -> Ä, OW -> Ö, OO -> Å in any application.")
    print("Press Ctrl+C to stop.\n")
    
    with Listener(on_press=hook.on_press, on_release=hook.on_release) as listener:
        try:
            listener.join()
        except KeyboardInterrupt:
            print("\nKeyboard hook stopped.")


if __name__ == "__main__":
    main()
