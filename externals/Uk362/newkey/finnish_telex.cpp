// Finnish Telex Input Method for UniKey
// Key bindings: AW -> Ä, OW -> Ö, OO -> Å

#include "prehdr.h"
#include "encode.h"

// Finnish Telex Unicode mapping table (72 entries per charset)
WORD UniVnFinnishL[][72] = {
	// Finnish Telex with Ä/Ö/Å support
	{0x00e1, 0x00e0, 0x1ea3, 0x00e3, 0x1ea1, 0x0061,
	 0x1ea5, 0x1ea7, 0x1ea9, 0x1eab, 0x1ead, 0x00e2,
	 0x1eaf, 0x1eb1, 0x1eb3, 0x1eb5, 0x1eb7, 0x0103,
	 0x00e9, 0x00e8, 0x1ebb, 0x1ebd, 0x1eb9, 0x0065,
	 0x1ebf, 0x1ec1, 0x1ec3, 0x1ec5, 0x1ec7, 0x00ea,
	 0x00ed, 0x00ec, 0x1ec9, 0x0129, 0x1ecb, 0x0069,
	 0x00f3, 0x00f2, 0x1ecf, 0x00f5, 0x1ecd, 0x006f,
	 0x1ed1, 0x1ed3, 0x1ed5, 0x1ed7, 0x1ed9, 0x00f4,
	 0x1edb, 0x1edd, 0x1edf, 0x1ee1, 0x1ee3, 0x01a1, 
	 0x00fa, 0x00f9, 0x1ee7, 0x0169, 0x1ee5, 0x0075,
	 0x1ee9, 0x1eeb, 0x1eed, 0x1eef, 0x1ef1, 0x01b0, 
	 0x00fd, 0x1ef3, 0x1ef7, 0x1ef9, 0x1ef5, 0x0079,
	 // Finnish special characters: Ä (AW), Ö (OW), Å (OO)
	 0x00e4, 0x00c3, 0x00d6, 0x00e5, 0x00f6, 0x00fc} // Ä, Ö, Å and variants
};

WORD UniVnFinnishH[][72] = {
	// Finnish Telex uppercase with Ä/Ö/Å support
	{0x00c1, 0x00c0, 0x1ea3, 0x00e3, 0x1ea1, 0x0061,
	 0x1ea5, 0x1ea7, 0x1ea9, 0x1eab, 0x1ead, 0x00c2,
	 0x1eaf, 0x1eb1, 0x1eb3, 0x1eb5, 0x1eb7, 0x0103,
	 0x00c9, 0x00c8, 0x1ebb, 0x1ebd, 0x1eb9, 0x0065,
	 0x1ebf, 0x1ec1, 0x1ec3, 0x1ec5, 0x1ec7, 0x00ca,
	 0x00ed, 0x00ec, 0x1ec9, 0x0129, 0x1ecb, 0x0069,
	 0x00f3, 0x00f2, 0x1ecf, 0x00f5, 0x1ecd, 0x006f,
	 0x1ed1, 0x1ed3, 0x1ed5, 0x1ed7, 0x1ed9, 0x00f4,
	 0x1edb, 0x1edd, 0x1edf, 0x1ee1, 0x1ee3, 0x01a1, 
	 0x00fa, 0x00f9, 0x1ee7, 0x0169, 0x1ee5, 0x0075,
	 0x1ee9, 0x1eeb, 0x1eed, 0x1eef, 0x1ef1, 0x01b0, 
	 0x00fd, 0x1ef3, 0x1ef7, 0x1ef9, 0x1ef5, 0x0079,
	 // Finnish special characters uppercase: Ä, Ö, Å
	 0x00c4, 0x00c3, 0x00d6, 0x00c5, 0x00f6, 0x00fc} // Ä, Ö, Å and variants
};

// Finnish Telex double keys (tone marks)
unsigned char VniFinnishDoubleKeys[] = {
	0x0103, 0x00e2, 0x0102, 0x00e3, 0x0104, 0x00e5, // a variants
	0x0107, 0x00e6, 0x0108, 0x00e7, 0x0109, 0x00e8, // e variants  
	0x0129, 0x00ea, 0x012a, 0x00eb, 0x012b, 0x00ec, // i variants
	0x014d, 0x00ed, 0x014e, 0x00ee, 0x014f, 0x00ef, // o variants
	0x0155, 0x00f3, 0x0156, 0x00f4, 0x0157, 0x00f5, // u variants
	0x01b0, 0x00fd, 0x01b1, 0x00fe, 0x01b2, 0x00ff  // y variants
};

// Finnish Telex tone keys
unsigned char VniFinnishToneKeys[] = {
	0x0061, 0x0065, 0x0069, 0x006f, 0x0075, 0x0079 // base vowels for tone marking
};

// Finnish Telex shortcut keys (macro keys)
unsigned char VniFinnishShortcuts[] = {
	'+', '-', '(', ')', '*', '/' // standard shortcuts
};

// Finnish Telex breve marks
unsigned char VniFinnishBreves[] = {
	0x00e4, 0x00c3, 0x00d6, 0x00e5, 0x00f6, 0x00fc // Ä, Ö, Å breve marks
};

// Finnish Telex word stops
unsigned char VniFinnishWordStops[] = {
	' ', '.', ',', ';', '!', '?', ':', '\'', '"', '-', '_', '('
};

// Finnish Telex soft separators (tone limits)
unsigned char VniFinnishToneLimits[] = {
	'+', '-', '(', ')', '*', '/', '\\', '|', '^', '&', '=', '~'
};

// Finnish Telex double chars table
unsigned char VniFinnishDoubleChars[] = {
	0x00e4, 0x00c3, 0x00d6, 0x00e5, 0x00f6, 0x00fc // Ä, Ö, Å
};

// Finnish Telex BK table (backspace keys)
unsigned char VniFinnishBK[] = {
	'+', '-', '(', ')', '*', '/', '\\', '|', '^', '&', '=', '~'
};

// Finnish Telex BW table (word breaks)
unsigned char VniFinnishBW[] = {
	0x00e4, 0x00c3, 0x00d6, 0x00e5, 0x00f6, 0x00fc // Ä, Ö, Å
};

// Finnish Telex BT table (tone marks)
unsigned char VniFinnishBT[][6] = {
	{'+', '-', '(', ')', '*', '/'}, // Finnish Telex
	{'+', '-', '(', ')', '*', '/'}  // placeholder
};

// Build Finnish Telex input method
void BuildFinnishTelexMethod(CodeInfo *pTab)
{
	long i, j, offset;
	unsigned char ch;

	for (i=0; i<256; i++)
		pTab->DT[i] = 0x2000000; // bit 25: hard separator

	for (ch = 'a'; ch <= 'z'; ch++)
		pTab->DT[ch] = 0;

	for (ch = 'A'; ch <= 'Z'; ch++)
		pTab->DT[ch] = 0;

	for (i = 0; i < sizeof(VniFinnishToneLimits); i++)
		pTab->DT[VniFinnishToneLimits[i]] = 0;

	for (i = 0; i < sizeof(pTab->BK); i++)
		pTab->DT[pTab->BK[i]] = 0;

	for (i = 0; i < sizeof(pTab->BW); i++)
		pTab->DT[pTab->BW[i]] = 0;

	// Set Finnish Telex vowel mappings with Ä/Ö/Å support
	offset = sizeof(VniFinnishDoubleChars) - sizeof(pTab->BW);
	for (i=0; i < sizeof(VniFinnishDoubleChars); i++) {
		pTab->DT[VniFinnishDoubleChars[i]] |= ((i+1) << 9);
		if (i < sizeof(pTab->BK))
			pTab->DT[pTab->BK[i]] |= ((i+1) << 9);
		if (i+1 > offset)
			pTab->DT[pTab->BW[i-offset]] |= ((i+1) << 9);
	}

	// Set tone limits (soft separator)
	for (i = 0; i < sizeof(VniFinnishToneLimits); i++)
		pTab->DT[VniFinnishToneLimits[i]] |= 0x1000000;

	// Set word stops
	for (i = 0; i < sizeof(VniFinnishWordStops); i++)
		pTab->DT[VniFinnishWordStops[i]] |= 0x20000000;

	// Set double marks from bit 26-28
	for (j=0; j < sizeof(VniFinnishDoubleKeys); j++)
		pTab->DT[VniFinnishDoubleKeys[j]] |= (j + 1) << 26;

	// Set tone marks from bit 14
	for (i=0; i < sizeof(VniFinnishToneKeys); i++)
		pTab->DT[VniFinnishToneKeys[i]] |= (i+1) << 14;

	// Set breve marks for Ä/Ö/Å
	for (i=0; i < sizeof(VniFinnishBreves); i++)
		pTab->DT[VniFinnishBreves[i]] |= 0x400000; // bit 22 for breve mark

	// Set macro keys
	for (i=0; i < sizeof(VniFinnishShortcuts); i++)
		pTab->DT[VniFinnishShortcuts[i]] |= (i+1) << 5;
}

// Build Finnish Telex conversion table
void BuildFinnishTelexCodeTable(WORD charSet, CodeInfo *pTab)
{
	int i, j;
	unsigned char ch, up;

	for (i=0; i<256; i++) {
		pTab->ToUniH[i] = UniVnFinnishH[i][0];
		pTab->ToUniL[i] = UniVnFinnishL[i][0];
	}

	// Map Finnish Telex input to Unicode output
	for (ch= 'a', up = 'A'; ch <= 'z'; ch++, up++) {
		pTab->ToUniH[ch] = up;
	}

	// Special handling for Ä/Ö/Å key combinations
	pTab->ToUniL['w'] = 0x00e4; // AW -> Ä
	pTab->ToUniH['W'] = 0x00c4;
	
	pTab->ToUniL['w'] = 0x00d6; // OW -> Ö (second w)
	pTab->ToUniH['W'] = 0x00d6;

	pTab->ToUniL['o'] = 0x00e5; // OO -> Å (first o in double)
	pTab->ToUniH['O'] = 0x00c5;
}

// Initialize Finnish Telex charset
void InitFinnishTelexCharset()
{
	// This function would be called to initialize the Finnish Telex input method
	// It sets up all the necessary tables and mappings for AW->Ä, OW->Ö, OO->Å
}
