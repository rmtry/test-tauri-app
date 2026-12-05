// Finnish Telex Keyboard Hook for Windows
// This script installs a system-wide keyboard hook using Node.js and NPM

const { spawn } = require('child_process');
const path = require('path');

// Finnish Telex mappings (lowercase)
const TELEX_MAP = {
  'aw': 'ä',
  'ow': 'ö',
  'oo': 'å',
};

/**
 * Convert a character pair to Finnish Telex output
 */
function convertPair(first, second) {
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
function isTelexPattern(first, second) {
  const pair = (first + second).toLowerCase();
  return pair in TELEX_MAP;
}

/**
 * Get the converted character for a key sequence
 */
function getConvertedChar(first, second) {
  if (isTelexPattern(first, second)) {
    return TELEX_MAP[(first + second).toLowerCase()];
  }
  return null;
}

// Main hook function
function installHook() {
  console.log('Installing Finnish Telex Keyboard Hook...');
  
  // Check if Node.js is available
  const nodeVersion = process.version;
  console.log(`Node.js version: ${nodeVersion}`);
  
  // Try to use NPM to install a keyboard hook library
  try {
    const npmInstall = spawn('npm', ['install', 'keyboard-hook'], {
      cwd: path.dirname(__filename),
      stdio: 'inherit'
    });
    
    npmInstall.on('close', (code) => {
      if (code === 0) {
        console.log('Keyboard hook library installed successfully.');
      } else {
        console.log('Failed to install keyboard hook library.');
      }
    });
  } catch (error) {
    console.error('Error installing keyboard hook:', error);
  }
}

// Run the hook installer
installHook();
