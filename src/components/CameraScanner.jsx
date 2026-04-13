import { useEffect, useRef, useState } from 'react'
import { captureFrame, processImage, terminateOCRWorker } from '../utils/imageProcessing'
import { loadImageFromFile } from '../utils/fileUpload'
import '../styles/CameraScanner.css'

export default function CameraScanner({ onScanComplete }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const fileInputRef = useRef(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [error, setError] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [useFileUpload, setUseFileUpload] = useState(false)

  useEffect(() => {
    startCamera()
    return () => {
      stopCamera()
      terminateOCRWorker()
    }
  }, [])

  const startCamera = async () => {
    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
      }
    } catch (err) {
      setError('Unable to access camera. Please check permissions.')
      console.error('Camera error:', err)
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop())
      setCameraActive(false)
    }
  }

  const capturePassport = async () => {
    if (!videoRef.current || !canvasRef.current) return

    try {
      setIsProcessing(true)
      setError(null)
      const imageData = captureFrame(videoRef.current, canvasRef.current)
      await processAndComplete(imageData, '📷 Captured')
    } catch (err) {
      setError('Failed to process image. Please try again.')
      console.error('Processing error:', err)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setIsProcessing(true)
      setError(null)
      const imageData = await loadImageFromFile(file)
      await processAndComplete(imageData, '📁 Uploaded')
    } catch (err) {
      setError('Failed to load or process image. Please ensure it\'s a valid image file.')
      console.error('File upload error:', err)
    } finally {
      setIsProcessing(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const processAndComplete = async (imageData, source) => {
    const ocrResult = await processImage(imageData)

    if (ocrResult.status === 'error') {
      setError(`OCR Error: ${ocrResult.error}. Using fallback data.`)
    }

    // Use extracted data from OCR or fallback to defaults
    const extractedData = ocrResult.extractedData || {}
    const scannedData = {
      documentNumber: extractedData.documentNumber || 'N/A',
      surname: extractedData.surname || 'N/A',
      givenNames: extractedData.givenNames || 'N/A',
      nationality: extractedData.nationality || 'N/A',
      dateOfBirth: extractedData.dateOfBirth || 'N/A',
      sex: extractedData.sex || 'N/A',
      dateOfIssue: extractedData.dateOfIssue || 'N/A',
      dateOfExpiry: extractedData.dateOfExpiry || 'N/A',
      signature: source,
      imageData: imageData,
      rawOCRText: ocrResult.rawText || '',
    }

    onScanComplete(scannedData)
  }

  return (
    <div className="camera-scanner">
      {error && <div className="error-message">{error}</div>}

      <div className="mode-toggle">
        <button
          className={`mode-button ${!useFileUpload ? 'active' : ''}`}
          onClick={() => {
            setUseFileUpload(false)
            if (!cameraActive) startCamera()
          }}
        >
          📷 Camera
        </button>
        <button
          className={`mode-button ${useFileUpload ? 'active' : ''}`}
          onClick={() => {
            setUseFileUpload(true)
            stopCamera()
          }}
        >
          📁 File Upload
        </button>
      </div>

      {!useFileUpload ? (
        <>
          <div className="camera-container">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="camera-feed"
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            <div className="frame-overlay">
              <svg viewBox="0 0 240 360" className="frame-guide">
                <rect x="10" y="10" width="220" height="340" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
                <text x="120" y="185" textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="12">
                  Center your passport
                </text>
              </svg>
            </div>
          </div>

          <div className="scanner-controls">
            <button
              onClick={capturePassport}
              disabled={!cameraActive || isProcessing}
              className="capture-button"
            >
              {isProcessing ? 'Processing with OCR...' : 'Scan Passport'}
            </button>
            <p className="instruction">Position passport within the frame and tap Scan</p>
          </div>
        </>
      ) : (
        <>
          <div className="file-upload-container">
            <div className="upload-area">
              <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <h3>Upload Passport Image</h3>
              <p>Click below or drag and drop</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="file-input"
              />
            </div>
          </div>

          <div className="scanner-controls">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="upload-button"
            >
              {isProcessing ? 'Processing with OCR...' : 'Choose Image'}
            </button>
            <p className="instruction">Select an image file from your device</p>
          </div>
        </>
      )}
    </div>
  )
}
