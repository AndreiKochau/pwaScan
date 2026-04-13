import Tesseract from 'tesseract.js'

let ocrWorker = null

/**
 * Initialize OCR worker
 */
async function initOCRWorker() {
  if (!ocrWorker) {
    ocrWorker = await Tesseract.createWorker()
  }
  return ocrWorker
}

/**
 * Capture frame from video element
 */
export function captureFrame(videoElement, canvasElement) {
  const context = canvasElement.getContext('2d')
  
  canvasElement.width = videoElement.videoWidth
  canvasElement.height = videoElement.videoHeight
  
  context.drawImage(videoElement, 0, 0)
  
  return canvasElement.toDataURL('image/jpeg', 0.8)
}

/**
 * Process captured image for passport scanning using Tesseract OCR
 */
export async function processImage(imageData) {
  try {
    const worker = await initOCRWorker()
    
    // Run OCR on the image
    const result = await worker.recognize(imageData)
    const extractedText = result.data.text
    
    // Extract passport data from OCR text
    const passportData = extractPassportData(extractedText)
    
    return {
      status: 'processed',
      timestamp: new Date().toISOString(),
      imageData: imageData,
      rawText: extractedText,
      extractedData: passportData,
    }
  } catch (error) {
    console.error('OCR Error:', error)
    return {
      status: 'error',
      timestamp: new Date().toISOString(),
      imageData: imageData,
      error: error.message,
    }
  }
}

/**
 * Extract structured passport data from OCR text
 */
export function extractPassportData(text) {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)
  
  const data = {
    documentNumber: extractDocumentNumber(lines, text),
    surname: extractSurname(lines, text),
    givenNames: extractGivenNames(lines, text),
    nationality: extractNationality(lines, text),
    dateOfBirth: extractDateOfBirth(lines, text),
    sex: extractSex(lines, text),
    dateOfIssue: extractDateOfIssue(lines, text),
    dateOfExpiry: extractDateOfExpiry(lines, text),
  }
  
  return data
}

/**
 * Extract document number (passport number)
 * Typically 8-9 alphanumeric characters
 */
function extractDocumentNumber(lines, text) {
  // Look for patterns like: A 12345678 or AB1234567
//   const passportNumberPatterns = [
//     /([A-Z]{1,2}\s?\d{6,8})/i,
//     /\b([A-Z]\d{7,8})\b/i,
//     /^([A-Z0-9]{8,10})$/m,
//   ]

  const passportNumberPatterns = [
    /(\d{7}[A-Z]\d{3}[A-Z]{2}\d)/i,
  ]

  for (const pattern of passportNumberPatterns) {
    const match = text.match(pattern)
    if (match) {
      return match[1].replace(/\s/g, '')
    }
  }
  
  return 'N/A'
}

/**
 * Extract surname (last name)
 */
function extractSurname(lines, text) {
  // Usually appears early in the document
  // Look for all-caps names
  const namePattern = /^([A-Z]{2,})\b/
  
  for (let i = 0; i < Math.min(lines.length, 5); i++) {
    const match = lines[i].match(namePattern)
    if (match) {
      return match[1]
    }
  }
  
  return 'N/A'
}

/**
 * Extract given names (first names)
 */
function extractGivenNames(lines, text) {
  // Usually follows surname or on same line
  const combinedNamePattern = /^([A-Z]{2,})\s+([A-Z\s]{2,})/m
  
  const match = text.match(combinedNamePattern)
  if (match) {
    return match[2].trim()
  }
  
  return 'N/A'
}

/**
 * Extract nationality (country code or full name)
 * Typically 3-letter country codes like USA, GBR, etc.
 */
function extractNationality(lines, text) {
  // Common 3-letter country codes
  const countryCodePattern = /\b([A-Z]{3})\b/
  
  for (const line of lines) {
    const match = line.match(countryCodePattern)
    if (match) {
      return match[1]
    }
  }
  
  return 'N/A'
}

/**
 * Extract date of birth
 * Handles formats: DD/MM/YYYY, YYYY-MM-DD, etc.
 */
function extractDateOfBirth(lines, text) {
  const datePatterns = [
    /DOB[:\s]*(\d{2}[/-]\d{2}[/-]\d{4})/i,
    /date.*birth[:\s]*(\d{2}[/-]\d{2}[/-]\d{4})/i,
    /\b(\d{2}[/-]\d{2}[/-]\d{4})\b/,
    /\b(\d{4}[/-]\d{2}[/-]\d{2})\b/,
  ]
  
  for (const pattern of datePatterns) {
    const match = text.match(pattern)
    if (match) {
      return formatDate(match[1])
    }
  }
  
  return 'N/A'
}

/**
 * Extract sex/gender (M, F, Male, Female, etc.)
 */
function extractSex(lines, text) {
  const sexPattern = /[Ss]ex|[Gg]ender|[Mm]ale|[Ff]emale|^[MF]$/m
  
  for (const line of lines) {
    if (sexPattern.test(line)) {
      const match = line.match(/[MF]/)
      if (match) {
        return match[0].toUpperCase()
      }
    }
  }
  
  return 'N/A'
}

/**
 * Extract date of issue
 */
function extractDateOfIssue(lines, text) {
  const datePatterns = [
    /issued?[:\s]*(\d{2}[/-]\d{2}[/-]\d{4})/i,
    /issue.*date[:\s]*(\d{2}[/-]\d{2}[/-]\d{4})/i,
  ]
  
  for (const pattern of datePatterns) {
    const match = text.match(pattern)
    if (match) {
      return formatDate(match[1])
    }
  }
  
  return 'N/A'
}

/**
 * Extract date of expiry
 */
function extractDateOfExpiry(lines, text) {
  const datePatterns = [
    /expir[iy][:\s]*(\d{2}[/-]\d{2}[/-]\d{4})/i,
    /valid.*until[:\s]*(\d{2}[/-]\d{2}[/-]\d{4})/i,
    /until[:\s]*(\d{2}[/-]\d{2}[/-]\d{4})/i,
  ]
  
  for (const pattern of datePatterns) {
    const match = text.match(pattern)
    if (match) {
      return formatDate(match[1])
    }
  }
  
  return 'N/A'
}

/**
 * Format date to YYYY-MM-DD
 */
function formatDate(dateString) {
  try {
    // Handle DD/MM/YYYY or DD-MM-YYYY
    const parts = dateString.split(/[/-]/)
    if (parts.length === 3) {
      let year, month, day
      
      // Detect format
      if (parts[2].length === 4) {
        // DD/MM/YYYY format
        day = parts[0].padStart(2, '0')
        month = parts[1].padStart(2, '0')
        year = parts[2]
      } else {
        // YYYY/MM/DD format
        year = parts[0]
        month = parts[1].padStart(2, '0')
        day = parts[2].padStart(2, '0')
      }
      
      return `${year}-${month}-${day}`
    }
  } catch (error) {
    console.error('Date parsing error:', error)
  }
  
  return dateString
}

/**
 * Clean up OCR worker (call when component unmounts)
 */
export async function terminateOCRWorker() {
  if (ocrWorker) {
    await ocrWorker.terminate()
    ocrWorker = null
  }
}

/**
 * Detect passport boundaries in image
 */
export function detectPassportBoundaries(canvasElement) {
  const context = canvasElement.getContext('2d')
  const imageData = context.getImageData(0, 0, canvasElement.width, canvasElement.height)
  
  // Simple edge detection algorithm
  const edges = detectEdges(imageData)
  const boundaries = findRectangularBoundary(edges, canvasElement.width, canvasElement.height)
  
  return boundaries
}

/**
 * Simple edge detection using Sobel operator
 */
function detectEdges(imageData) {
  const { data, width, height } = imageData
  const edges = new Uint8ClampedArray(width * height)
  
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4
      
      // Get grayscale values of neighboring pixels
      const topLeft = data[((y - 1) * width + x - 1) * 4]
      const top = data[((y - 1) * width + x) * 4]
      const topRight = data[((y - 1) * width + x + 1) * 4]
      const left = data[(y * width + x - 1) * 4]
      const right = data[(y * width + x + 1) * 4]
      const bottomLeft = data[((y + 1) * width + x - 1) * 4]
      const bottom = data[((y + 1) * width + x) * 4]
      const bottomRight = data[((y + 1) * width + x + 1) * 4]
      
      // Sobel operator
      const gx = -topLeft + topRight - 2 * left + 2 * right - bottomLeft + bottomRight
      const gy = -topLeft - 2 * top - topRight + bottomLeft + 2 * bottom + bottomRight
      
      edges[y * width + x] = Math.hypot(gx, gy) > 100 ? 255 : 0
    }
  }
  
  return edges
}

/**
 * Find rectangular boundary from edges
 */
function findRectangularBoundary(edges, width, height) {
  // Simple approach: find bounding box of edge pixels
  let minX = width,
    maxX = 0,
    minY = height,
    maxY = 0
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (edges[y * width + x] > 128) {
        minX = Math.min(minX, x)
        maxX = Math.max(maxX, x)
        minY = Math.min(minY, y)
        maxY = Math.max(maxY, y)
      }
    }
  }
  
  if (minX < maxX && minY < maxY) {
    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    }
  }
  
  return null
}
