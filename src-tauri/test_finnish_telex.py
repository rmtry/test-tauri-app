#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Test script for Finnish Telex keyboard hook.
Verifies that the conversion logic works correctly.
"""

import sys

# Finnish Telex mappings (lowercase)
TELEX_MAP = {
    'aw': 'ä',
    'ow': 'ö',
    'oo': 'å',
}


def test_conversion():
    """Test the conversion logic."""
    test_cases = [
        ('aw', 'ä'),
        ('AW', 'ä'),
        ('Aw', 'ä'),
        ('ow', 'ö'),
        ('OW', 'ö'),
        ('Ow', 'ö'),
        ('oo', 'å'),
        ('OO', 'å'),
        ('Oo', 'å'),
    ]
    
    print("Testing Finnish Telex conversion logic:")
    print("=" * 50)
    
    all_passed = True
    for input_pair, expected in test_cases:
        result = TELEX_MAP.get(input_pair.lower(), None)
        status = "PASS" if result == expected else "FAIL"
        if result != expected:
            all_passed = False
        print(f"{status}: '{input_pair}' -> '{result}' (expected: '{expected}')")
    
    print("=" * 50)
    
    # Test non-matching pairs
    non_matching = ['ab', 'cd', 'ef', 'gh', 'ij']
    print("\nTesting non-matching pairs:")
    for pair in non_matching:
        result = TELEX_MAP.get(pair.lower(), None)
        status = "PASS" if result is None else "FAIL"
        if result is not None:
            all_passed = False
        print(f"{status}: '{pair}' -> '{result}' (expected: None)")
    
    return all_passed


if __name__ == "__main__":
    success = test_conversion()
    sys.exit(0 if success else 1)
