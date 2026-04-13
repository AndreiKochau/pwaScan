import { useState } from 'react'
import CameraScanner from './components/CameraScanner'
import PassportData from './components/PassportData'
import Header from './components/Header'
import './App.css'

export default function App() {
  const [scannedData, setScannedData] = useState(null)
  const [isScanning, setIsScanning] = useState(true)

  const handleScanComplete = (data) => {
    setScannedData(data)
    setIsScanning(false)
  }

  const handleScanAgain = () => {
    setScannedData(null)
    setIsScanning(true)
  }

  return (
    <div className="app">
      <Header />
      <main className="main-content">
        {isScanning ? (
          <CameraScanner onScanComplete={handleScanComplete} />
        ) : (
          <PassportData data={scannedData} onScanAgain={handleScanAgain} />
        )}
      </main>
    </div>
  )
}
