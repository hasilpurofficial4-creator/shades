import { useState, useMemo, useCallback } from 'react'
import { colors, type Color } from './colors'
import './App.css'

function getLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const [rs, gs, bs] = [r, g, b].map(c =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  )
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeColor, setActiveColor] = useState<Color | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const filteredColors = useMemo(() => {
    if (!searchTerm.trim()) return colors
    const term = searchTerm.trim().toLowerCase()
    return colors.filter(c =>
      c.code.toLowerCase().includes(term) ||
      c.hex.toLowerCase().includes(term) ||
      c.name.toLowerCase().includes(term)
    )
  }, [searchTerm])

  const handleSearch = useCallback(() => {
    if (!searchTerm.trim()) {
      setActiveColor(null)
      return
    }
    const term = searchTerm.trim().toLowerCase()
    const exact = colors.find(c => c.code.toLowerCase() === term)
    if (exact) {
      setActiveColor(exact)
    } else if (filteredColors.length > 0) {
      setActiveColor(filteredColors[0])
    } else {
      setActiveColor(null)
    }
  }, [searchTerm, filteredColors])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch()
  }, [handleSearch])

  const handleColorClick = useCallback((color: Color) => {
    setActiveColor(color)
    setSearchTerm(color.code)
  }, [])

  const handleReset = useCallback(() => {
    setSearchTerm('')
    setActiveColor(null)
  }, [])

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedCode(text)
    setTimeout(() => setCopiedCode(null), 1500)
  }, [])

  const bgColor = activeColor?.hex || '#ffffff'
  const luminance = activeColor ? getLuminance(activeColor.hex) : 1
  const textColor = luminance > 0.4 ? '#1a1a2e' : '#ffffff'
  const cardBg = luminance > 0.4 ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.45)'
  const cardText = luminance > 0.4 ? '#1a1a2e' : '#f0f0f0'

  return (
    <div
      className="app"
      style={{
        backgroundColor: activeColor ? bgColor : undefined,
        transition: 'background-color 0.5s ease'
      }}
    >
      <header className="app-header" style={{ color: activeColor ? textColor : undefined }}>
        <h1 className="app-title">Color Palette Explorer</h1>
        <p className="app-subtitle">{colors.length} colors from thread collection</p>

        <div className="search-container">
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search by color code (e.g. 3001), hex, or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                backgroundColor: activeColor ? (luminance > 0.4 ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.15)') : undefined,
                color: activeColor ? textColor : undefined,
                borderColor: activeColor ? (luminance > 0.4 ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.2)') : undefined
              }}
            />
            <button className="search-btn" onClick={handleSearch}>
              Search
            </button>
            {activeColor && (
              <button className="reset-btn" onClick={handleReset}>
                ✕
              </button>
            )}
          </div>
        </div>

        {activeColor && (
          <div className="active-color-banner" style={{
            backgroundColor: cardBg,
            color: cardText
          }}>
            <div className="active-swatch" style={{ backgroundColor: activeColor.hex }} />
            <div className="active-info">
              <span className="active-code">Code: {activeColor.code}</span>
              <span className="active-hex">{activeColor.hex}</span>
              <span className="active-name">{activeColor.name}</span>
            </div>
            <button className="copy-btn" onClick={() => handleCopy(activeColor.hex)}>
              {copiedCode === activeColor.hex ? '✓ Copied!' : 'Copy HEX'}
            </button>
          </div>
        )}
      </header>

      <main className="palette-grid">
        {filteredColors.length === 0 ? (
          <div className="no-results">
            <p>No colors found for "{searchTerm}"</p>
          </div>
        ) : (
          filteredColors.map((color, i) => {
            const isActive = activeColor?.code === color.code
            const cLum = getLuminance(color.hex)
            return (
              <div
                key={`${color.code}-${i}`}
                className={`color-card ${isActive ? 'active' : ''}`}
                onClick={() => handleColorClick(color)}
              >
                <div className="color-swatch" style={{ backgroundColor: color.hex }}>
                  <span className="swatch-hex" style={{ color: cLum > 0.4 ? '#333' : '#fff' }}>
                    {color.hex}
                  </span>
                </div>
                <div className="color-info">
                  <span className="color-code">{color.code}</span>
                  <span className="color-name">{color.name}</span>
                </div>
                <button
                  className="card-copy-btn"
                  onClick={(e) => { e.stopPropagation(); handleCopy(color.hex) }}
                >
                  {copiedCode === color.hex ? '✓' : '⎘'}
                </button>
              </div>
            )
          })
        )}
      </main>

      {filteredColors.length > 0 && (
        <footer className="app-footer">
          <p>Showing {filteredColors.length} of {colors.length} colors • Click a color to change background</p>
        </footer>
      )}
    </div>
  )
}

export default App
