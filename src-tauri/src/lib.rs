// Finnish Telex conversion mappings
const FINNISH_TELEX_MAP: &[(&str, &str)] = &[
    ("aw", "ä"),
    ("ow", "ö"),
    ("oo", "å"),
    ("AW", "Ä"),
    ("OW", "Ö"),
    ("OO", "Å"),
];

/// Convert Finnish Telex patterns in text
pub fn convert_finnish_telex(text: &str) -> String {
    let mut result = String::new();
    let mut i = 0;
    
    while i < text.len() {
        let current = text.as_bytes()[i] as char;
        
        // Check for Finnish Telex combinations (2-character sequences)
        if i + 1 < text.len() {
            let next = text.as_bytes()[i + 1] as char;
            let pair = format!("{}{}", current.to_lowercase(), next.to_lowercase());
            
            if let Some((_, replacement)) = FINNISH_TELEX_MAP.iter().find(|(p, _)| p == &pair) {
                // Check case of the first character to determine output case
                if current.is_ascii_uppercase() && next.is_ascii_uppercase() {
                    result.push_str("Å"); // Å for OO uppercase
                } else if current.is_ascii_uppercase() {
                    result.push_str("Ä"); // AW uppercase
                } else if next.is_ascii_uppercase() {
                    result.push_str("Ö"); // OW with mixed case
                } else {
                    result.push(replacement.chars().next().unwrap());
                }
                i += 2;
                continue;
            }
        }
        
        // Regular character (no conversion)
        result.push(current);
        i += 1;
    }
    
    result
}

/// Check if a character pair is a Finnish Telex pattern
pub fn is_finnish_telex_pair(first: char, second: char) -> bool {
    let pair = format!("{}{}", first.to_lowercase(), second.to_lowercase());
    FINNISH_TELEX_MAP.iter().any(|(p, _)| p == &pair)
}

/// Get the replacement for a Finnish Telex pattern
pub fn get_finnish_telex_replacement(first: char, second: char) -> Option<char> {
    let pair = format!("{}{}", first.to_lowercase(), second.to_lowercase());
    FINNISH_TELEX_MAP.iter().find(|(p, _)| p == &pair).map(|(_, r)| r.chars().next().unwrap())
}
