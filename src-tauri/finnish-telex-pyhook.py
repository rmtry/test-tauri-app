#!/usr/bin/env python3
"""
Finnish Telex Keyboard Hook - Simple Python implementation
Converts AW->Ä, OW->Ö, OO->Å in any application (Notepad, Word, etc.)
"""

import pynput
from pynput.keyboard import Key, Listener
import time

# Finnish Telex mappings
TELEX_MAP = {
    'aw': 'ä',
    'ow': 'ö',
    'oo': 'å',
}

class FinnishTelexHook:
    def __init__(self):
        self.last_key = None
        self.buffer = ""
    
    def on_press(self, key):
        """Handle key press events."""
        try:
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
                        
                        # Check case - if both keys were uppercase, convert to uppercase
                        if char.isupper():
                            converted = converted.upper()
                        
                        print(f"Converting {pair} -> {converted}")
                        
                        # Send the converted character to active window
                        self.send_to_active_window(converted)
                        
                        # Clear buffer and block original key
                        self.buffer = ""
                        return False
                    
                    # Not a Finnish Telex pattern, keep the last char
                    self.buffer = self.buffer[-1]
                    
        except Exception as e:
            print(f"Error handling key press: {e}")
        
        return True
    
    def on_release(self, key):
        """Handle key release events."""
        try:
            if hasattr(key, 'char') and key.char:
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
    """Main function to start the keyboard hook."""
    hook = FinnishTelexHook()
    
    print("Starting Finnish Telex Keyboard Hook...")
    print("Type AW -> Ä, OW -> Ö, OO -> Å")
    print("Press Ctrl+C to stop.\n")
    
    with Listener(on_press=hook.on_press, on_release=hook.on_release) as listener:
        try:
            listener.join()
        except KeyboardInterrupt:
            print("\nKeyboard hook stopped.")

if __name__ == "__main__":
    main()
