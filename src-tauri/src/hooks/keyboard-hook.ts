// Finnish Telex Keyboard Hook for Tauri
// This module handles system-wide keyboard input conversion

import { invoke } from '@tauri-apps/api/core';

export interface TelexConversion {
  pattern: string;
  converted: string;
}

// Finnish Telex mappings (lowercase)
const TELEX_MAP: Record<string, string> = {
  'aw': 'ä',
  'ow': 'ö',
  'oo': 'å',
};

/**
 * Convert a character pair to Finnish Telex output
 */
export function convertPair(first: string, second: string): string | null {
  const lowerFirst = first.toLowerCase();
  const lowerSecond = second.toLowerCase();
  
  // Check for Finnish Telex patterns
  if (lowerFirst === 'a' && lowerSecond === 'w') return 'ä';
  if (lowerFirst === 'o' && lowerSecond === 'w') return 'ö';
  if (lowerFirst === 'o' && lowerSecond === 'o') return 'å';
  
  // Return first character if no match
  return first;
}

/**
 * Check if a key sequence matches Finnish Telex pattern
 */
export function isTelexPattern(first: string, second: string): boolean {
  const pair = (first + second).toLowerCase();
  return pair in TELEX_MAP;
}

/**
 * Get the converted character for a key sequence
 */
export function getConvertedChar(first: string, second: string): string | null {
  if (isTelexPattern(first, second)) {
    return TELEX_MAP[(first + second).toLowerCase()];
  }
  return null;
}
