import { useEffect } from 'react'
import { saveToLocalStorage, loadFromLocalStorage } from '../utils/storage'
import '../styles/PassportData.css'

export default function PassportData({ data, onScanAgain }) {
  useEffect(() => {
    if (data) {
      saveToLocalStorage('lastScan', data)
    }
  }, [data])

  if (!data) {
    return <div>Loading...</div>
  }

  return (
    <div className="passport-data">
      <div className="data-card">
        <h2>Scanned Information</h2>

        <div className="data-section">
          <h3>Personal Information</h3>
          <div className="data-field">
            <label>Surname:</label>
            <p>{data.surname}</p>
          </div>
          <div className="data-field">
            <label>Given Names:</label>
            <p>{data.givenNames}</p>
          </div>
          <div className="data-field">
            <label>Date of Birth:</label>
            <p>{formatDate(data.dateOfBirth)}</p>
          </div>
          <div className="data-field">
            <label>Sex:</label>
            <p>{data.sex === 'M' ? 'Male' : 'Female'}</p>
          </div>
          <div className="data-field">
            <label>Nationality:</label>
            <p>{data.nationality}</p>
          </div>
        </div>

        <div className="data-section">
          <h3>Document Information</h3>
          <div className="data-field">
            <label>Document Number:</label>
            <p>{data.documentNumber}</p>
          </div>
          <div className="data-field">
            <label>Issue Date:</label>
            <p>{formatDate(data.dateOfIssue)}</p>
          </div>
          <div className="data-field">
            <label>Expiry Date:</label>
            <p>{formatDate(data.dateOfExpiry)}</p>
          </div>
        </div>

        {data.imageData && (
          <div className="data-section">
            <h3>Captured Image</h3>
            <img
              src={data.imageData}
              alt="Captured passport"
              className="passport-image"
            />
          </div>
        )}

        {data.rawOCRText && (
          <div className="data-section">
            <h3>OCR Raw Text</h3>
            <div className="raw-text-container">
              <p className="raw-text">{data.rawOCRText}</p>
              <p className="text-note">This is the raw text extracted by OCR engine. Extracted fields above are parsed from this text.</p>
            </div>
          </div>
        )}

        <div className="action-buttons">
          <button onClick={onScanAgain} className="scan-again-button">
            Scan Again
          </button>
          <button onClick={() => downloadAsJSON(data)} className="download-button">
            Download Data
          </button>
        </div>
      </div>
    </div>
  )
}

function formatDate(dateString) {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function downloadAsJSON(data) {
  const { imageData, rawOCRText, ...exportData } = data
  const json = JSON.stringify(exportData, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `passport-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}
