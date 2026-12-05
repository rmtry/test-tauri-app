import { useState } from 'react'
import './App.css'

// Finnish Telex conversion mappings
const FINNISH_TELEX_MAP: Record<string, string> = {
  // AW -> Ä (lowercase)
  'aw': 'ä',
  // OW -> Ö (lowercase)  
  'ow': 'ö',
  // OO -> Å (lowercase)
  'oo': 'å',
  // AW -> Ä (uppercase)
  'AW': 'Ä',
  // OW -> Ö (uppercase)
  'OW': 'Ö',
  // OO -> Å (uppercase)
  'OO': 'Å',
}

function convertFinnishTelex(text: string): string {
  let result = ''
  let i = 0
  
  while (i < text.length) {
    const current = text[i]
    
    // Check for Finnish Telex combinations (2-character sequences)
    if (i + 1 < text.length) {
      const next = text[i + 1]
      const pair = current.toLowerCase() + next.toLowerCase()
      
      if (pair in FINNISH_TELEX_MAP) {
        // Check case of the first character to determine output case
        if (current === current.toUpperCase()) {
          result += FINNISH_TELEX_MAP[current.toUpperCase() + next.toUpperCase()]
        } else {
          result += FINNISH_TELEX_MAP[pair]
        }
        i += 2
        continue
      }
    }
    
    // Regular character (no conversion)
    result += current
    i++
  }
  
  return result
}

function App() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [history, setHistory] = useState<Array<{ input: string; output: string }>>([])

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    
    // Convert Finnish Telex patterns
    const converted = convertFinnishTelex(newValue)
    
    setInput(newValue)
    setOutput(converted)
    
    // Add to history if changed
    if (newValue !== output) {
      setHistory(prev => [...prev.slice(-49), { input: newValue, output: converted }])
    }
  }

  return (
    <div className="app">
      <h1>Finnish Telex Input</h1>
      
      <div className="input-section">
        <label htmlFor="input-text">Type here (use AW for Ä, OW for Ö, OO for Å):</label>
        <textarea
          id="input-text"
          value={input}
          onChange={handleInputChange}
          placeholder="Type your text here..."
          rows={10}
          className="input-textarea"
        />
      </div>

      <div className="output-section">
        <label htmlFor="output-text">Converted output:</label>
        <textarea
          id="output-text"
          value={output}
          readOnly
          placeholder="Converted text will appear here..."
          rows={10}
          className="output-textarea"
        />
      </div>

      <div className="history-section">
        <h2>Conversion History</h2>
        {history.map((item, index) => (
          <div key={index} className="history-item">
            <span className="history-input">{item.input}</span>
            <span className="arrow">→</span>
            <span className="history-output">{item.output}</span>
          </div>
        ))}
      </div>

      <div className="info-section">
        <h3>How to use:</h3>
        <ul>
          <li>Type <code>AW</code> anywhere → becomes <code>Ä</code></li>
          <li>Type <code>OW</code> anywhere → becomes <code>Ö</code></li>
          <li>Type <code>OO</code> anywhere → becomes <code>Å</code></li>
        </ul>
      </div>
    </div>
  )
}

export default App
