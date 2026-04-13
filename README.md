# Passport Scanner PWA

A React progressive web application for scanning and automatically extracting passport information using OCR (Optical Character Recognition).

## Features

- 📷 **Camera-based scanning** - Capture passport images directly from your device camera
- 📁 **File upload** - Upload existing passport images for processing
- 🧠 **OCR with Tesseract.js** - Automatic text extraction and parsing from passport images
- 📱 **Mobile-friendly** - Fully responsive design optimized for all devices
- 🔒 **Privacy-first** - Works entirely offline, all processing happens on your device
- 🚀 **Progressive Web App** - Installable as an app, works offline with service workers
- 💾 **Local storage** - Automatically saves your scans for later access
- ⬇️ **Export data** - Download scanned passport information as JSON

## How It Works

### Tesseract.js OCR Integration

The app uses **Tesseract.js** (v5.0.0+), a pure-JavaScript implementation of the Tesseract OCR engine, to extract text from passport images. Here's the processing pipeline:

1. **Image Capture/Upload** - User captures a photo or uploads an image
2. **OCR Recognition** - Tesseract.js processes the image and extracts all visible text
3. **Data Extraction** - Regular expressions parse the OCR text to identify:
   - Document number (passport number)
   - Surname & given names
   - Date of birth
   - Nationality
   - Gender
   - Issue & expiry dates
4. **Display Results** - Structured data is displayed, with option to review raw OCR text

### Passport Data Extraction

The extraction engine recognizes common passport text patterns and formats:

- **Document Number**: 8-10 alphanumeric patterns (e.g., `A12345678`)
- **Names**: All-caps text at the beginning of document
- **Dates**: Multiple date format support (DD/MM/YYYY, YYYY-MM-DD, etc.)
- **Nationality**: 3-letter country codes (USA, GBR, FRA, etc.)
- **Gender**: Single letter indicators (M/F)

Raw OCR text is also displayed for verification purposes.

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Dependencies

### Main Dependencies
- **react** (18.2.0+) - UI framework
- **react-dom** (18.2.0+) - DOM rendering
- **tesseract.js** (5.0.0+) - OCR engine for text extraction
- **zustand** (4.4.0+) - State management

### Dev Dependencies
- **vite** (5.0.0+) - Build tool & dev server
- **vite-plugin-pwa** (0.17.0+) - PWA support
- **@vitejs/plugin-react** (4.2.0+) - React support
- **eslint** (8.54.0+) - Code linting
- **prettier** (3.1.0+) - Code formatting

## Project Structure

```
pwaScan/
├── src/
│   ├── components/
│   │   ├── CameraScanner.jsx      # Camera & file upload interface
│   │   ├── PassportData.jsx       # Results display
│   │   └── Header.jsx             # App header
│   ├── utils/
│   │   ├── imageProcessing.js     # Tesseract OCR & data extraction
│   │   ├── fileUpload.js          # File handling utilities
│   │   └── storage.js             # LocalStorage persistence
│   ├── styles/
│   │   ├── CameraScanner.css      # Camera UI styles
│   │   ├── PassportData.css       # Results display styles
│   │   └── Header.css             # Header styles
│   ├── sw.js                      # Service worker for offline support
│   ├── main.jsx                   # App entry point
│   ├── App.jsx                    # Main app component
│   └── index.css                  # Global styles
├── public/
│   ├── offline.html               # Offline fallback
│   └── manifest.json              # PWA manifest
├── index.html                     # HTML template
├── vite.config.js                 # Vite configuration
├── package.json                   # Dependencies
└── README.md                      # This file
```

## Usage

### Camera Scanning
1. Click the **📷 Camera** button
2. Position your passport within the frame
3. Tap **Scan Passport**
4. Wait for OCR processing
5. Review extracted data and raw OCR text
6. Download as JSON or scan again

### File Upload
1. Click the **📁 File Upload** button
2. Select or drag & drop a passport image
3. Wait for OCR processing
4. Review and download results

## OCR Configuration

The Tesseract.js worker is automatically initialized on first use and reused for subsequent operations. For multi-language support, you can modify the language configuration in `src/utils/imageProcessing.js`:

```javascript
// Currently configured for English
// To add more languages:
await worker.loadLanguage('eng+fra'); // English + French
await worker.initialize('eng+fra');
```

## Browser Requirements

- **Camera API**: Requires HTTPS or localhost for camera access
- **ServiceWorker**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **LocalStorage**: Requires browser support for local storage

## Performance Considerations

- First OCR run initializes Tesseract worker (~20-30s depending on connection)
- Subsequent runs are much faster (~5-10s per image)
- Image processing happens client-side, no data leaves your device
- Optimized for passports; may vary with different document types

## Limitations

- OCR accuracy depends on image quality and resolution
- Works best with clear, well-lit passport images
- May need manual correction for poor quality images
- Supports English-labeled passports; multilingual support can be added

## Development

### Running Tests
```bash
npm run lint
```

### Code Formatting
```bash
npm run format
```

### Build Output
```bash
npm run build
# Creates optimized `dist/` folder
```

## Privacy & Security

- ✅ **100% offline** - No data sent to external servers
- ✅ **No tracking** - No analytics or telemetry
- ✅ **Local processing** - All OCR happens on your device
- ✅ **Secure** - Data stored only in browser LocalStorage

## License

MIT

## Future Enhancements

- [ ] Multi-language OCR support
- [ ] Passport field validation
- [ ] MRZ (Machine Readable Zone) parsing
- [ ] Face detection for photo validation
- [ ] Batch processing multiple documents
- [ ] Cloud backup option
- [ ] Historical scan management
- [ ] Improved data extraction accuracy