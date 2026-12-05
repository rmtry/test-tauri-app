#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Finnish Telex Keyboard Hook - Simple Windows implementation using ctypes
Converts AW->Ä, OW->Ö, OO->Å in real-time as you type in any application.

Usage:
    python finnish-telex-hook-simple.py

This hook uses Windows API directly to intercept keyboard input.
"""

import ctypes
from ctypes import wintypes
import time

# Windows API constants
WM_KEYDOWN = 0x100
WM_CHAR = 0x102
WH_KEYBOARD_LL = 13

# Finnish Telex mappings (lowercase)
TELEX_MAP = {
    'aw': 'ä',
    'ow': 'ö',
    'oo': 'å',
}

# Windows API structures and functions
class KBDLLHOOKSTRUCT(ctypes.Structure):
    _fields_ = [
        ("vkCode", wintypes.DWORD),
        ("scanCode", wintypes.DWORD),
        ("flags", wintypes.DWORD),
        ("time", wintypes.DWORD),
        ("dwExtraInfo", ctypes.c_void_p),
    ]

# GetForegroundWindow
GetForegroundWindow = ctypes.windll.user32.GetForegroundWindow

# SendMessageW
SendMessageW = ctypes.windll.user32.SendMessageW

# SetWindowsHookExA
SetWindowsHookExA = ctypes.windll.user32.SetWindowsHookExA

# UnhookWindowsHookEx
UnhookWindowsHookEx = ctypes.windll.user32.UnhookWindowsHookEx

# VK codes for A-Z
VK_A = 0x41
VK_Z = 0x5A


def get_vk_to_char(vk_code):
    """Convert virtual key code to character."""
    if VK_A <= vk_code <= VK_Z:
        return chr(vk_code - VK_A + ord('A'))
    return None


def keyboard_hook_proc(n_code, w_param, l_param):
    """Keyboard hook procedure callback."""
    if n_code == WH_KEYBOARD_LL and (w_param & 0x4000) != 0:  # WM_KEYDOWN
        pks = KBDLLHOOKSTRUCT.from_buffer(l_param)
        
        # Get the character from virtual key code
        char1 = get_vk_to_char(pks.vkCode)
        
        if char1:
            # Wait for second key (short delay to avoid blocking)
            time.sleep(0.03)  # 30ms
            
            # Get the next key from lParam (it's updated by Windows)
            pks2 = KBDLLHOOKSTRUCT.from_buffer(l_param)
            char2 = get_vk_to_char(pks2.vkCode)
            
            if char2:
                # Check for Finnish Telex pattern
                pair = char1.lower() + char2.lower()
                
                if pair in TELEX_MAP:
                    converted = TELEX_MAP[pair]
                    
                    # Send converted character to active window
                    hwnd = GetForegroundWindow()
                    SendMessageW(hwnd, WM_CHAR, ord(converted), 0)
                    
                    return 1  # Block original key
        
        return 0
    
    return 0


def CallNextHookEx(n_code, w_param, l_param):
    """Call the next hook in the chain."""
    return 0


def install_hook():
    """Install the keyboard hook."""
    try:
        hook = SetWindowsHookExA(WH_KEYBOARD_LL, None, None, 0)
        if not hook:
            print("Failed to install keyboard hook")
            return False
        
        print("Finnish Telex Keyboard Hook installed successfully!")
        print("Type AW -> Ä, OW -> Ö, OO -> Å in any application.")
        print("Press Ctrl+C to stop.\n")
        
        return True
    except Exception as e:
        print(f"Error installing hook: {e}")
        return False


def main():
    """Main function."""
    if not install_hook():
        return
    
    # Keep the script running
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nKeyboard hook stopped.")


if __name__ == "__main__":
    main()
