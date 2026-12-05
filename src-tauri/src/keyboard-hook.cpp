// Finnish Telex Keyboard Hook - Windows DLL implementation
// This DLL will be loaded by the Tauri app and intercepts all keyboard input

#include <windows.h>
#include <tchar.h>

// Finnish Telex mappings (lowercase)
const wchar_t* TELEX_MAP[] = {
    L"aw", L"ä",
    L"ow", L"ö",
    L"oo", L"å",
};

// Convert a character pair to Finnish Telex output
wchar_t convert_pair(wchar_t first, wchar_t second) {
    wchar_t lower_first = towlower(first);
    wchar_t lower_second = towlower(second);
    
    // Check for Finnish Telex patterns
    if (lower_first == L'a' && lower_second == L'w') return L'ä';
    if (lower_first == L'o' && lower_second == L'w') return L'ö';
    if (lower_first == L'o' && lower_second == L'o') return L'å';
    
    // Return first character if no match
    return first;
}

// Keyboard hook procedure
LRESULT CALLBACK KeyboardProc(int nCode, WPARAM wParam, LPARAM lParam) {
    if (nCode == HC_ACTION && wParam == WM_KEYDOWN) {
        KBDLLHOOKSTRUCT* pks = (KBDLLHOOKSTRUCT*)lParam;
        
        // Get the character from virtual key code
        wchar_t char1 = 0;
        
        // Handle printable characters
        if (pks->vkCode >= 'A' && pks->vkCode <= 'Z') {
            char1 = (wchar_t)(pks->vkCode - 'A' + L'A');
        } else if (pks->vkCode >= 'a' && pks->vkCode <= 'z') {
            char1 = (wchar_t)(pks->vkCode - 'a' + L'a');
        }
        
        // Check for Finnish Telex patterns (2-character sequences)
        if (char1 != 0) {
            // Wait a short time for the second key
            Sleep(30);
            
            // Get the next key from lParam (it's updated)
            KBDLLHOOKSTRUCT* pks2 = (KBDLLHOOKSTRUCT*)lParam;
            wchar_t char2 = 0;
            
            if (pks2->vkCode >= 'A' && pks2->vkCode <= 'Z') {
                char2 = (wchar_t)(pks2->vkCode - 'A' + L'A');
            } else if (pks2->vkCode >= 'a' && pks2->vkCode <= 'z') {
                char2 = (wchar_t)(pks2->vkCode - 'a' + L'a');
            }
            
            // Check if this is a Finnish Telex pattern
            wchar_t converted = convert_pair(char1, char2);
            
            // If conversion happened and it's not the same character, send converted char
            if (converted != char1) {
                // Send converted character to active window
                PostMessage(GetForegroundWindow(), WM_CHAR, (WPARAM)converted, 0);
                return 1;  // Block original key
            }
        }
    }
    
    return CallNextHookEx(NULL, nCode, wParam, lParam);
}

// DLL entry point - loads the hook
BOOL APIENTRY DllMain(HMODULE hModule, DWORD ul_reason_for_call, LPVOID lpReserved) {
    switch (ul_reason_for_call) {
        case DLL_PROCESS_ATTACH:
            // Install keyboard hook
            HHOOK hook = SetWindowsHookEx(WH_KEYBOARD_LL, KeyboardProc, NULL, 0);
            if (!hook) {
                MessageBox(NULL, L"Failed to install keyboard hook", L"Finnish Telex Hook Error", MB_ICONERROR);
                return FALSE;
            }
            
            // Store hook handle in global variable (simplified)
            break;
        case DLL_PROCESS_DETACH:
            // Uninstall hook on exit
            HHOOK hook = GetKeyboardHook();
            if (hook) {
                UnhookWindowsHookEx(hook);
            }
            break;
    }
    return TRUE;
}

// Helper function to get keyboard hook handle (simplified for DLL)
HHOOK GetKeyboardHook() {
    // This is a simplified version - in real implementation, you'd need to store the hook handle
    return NULL;
}
