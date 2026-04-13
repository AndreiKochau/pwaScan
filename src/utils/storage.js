/**
 * LocalStorage utility functions for offline data persistence
 */

const STORAGE_PREFIX = 'pwaScan_'

/**
 * Save data to localStorage
 */
export function saveToLocalStorage(key, data) {
  try {
    const serialized = JSON.stringify(data)
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, serialized)
    return true
  } catch (error) {
    console.error('Error saving to localStorage:', error)
    return false
  }
}

/**
 * Load data from localStorage
 */
export function loadFromLocalStorage(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(`${STORAGE_PREFIX}${key}`)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.error('Error loading from localStorage:', error)
    return defaultValue
  }
}

/**
 * Remove data from localStorage
 */
export function removeFromLocalStorage(key) {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${key}`)
    return true
  } catch (error) {
    console.error('Error removing from localStorage:', error)
    return false
  }
}

/**
 * Clear all pwaScan data from localStorage
 */
export function clearAllStorage() {
  try {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(key)
      }
    })
    return true
  } catch (error) {
    console.error('Error clearing localStorage:', error)
    return false
  }
}

/**
 * Get scan history
 */
export function getScanHistory() {
  try {
    const history = loadFromLocalStorage('scanHistory', [])
    return Array.isArray(history) ? history : []
  } catch (error) {
    console.error('Error getting scan history:', error)
    return []
  }
}

/**
 * Add scan to history
 */
export function addToScanHistory(scanData) {
  try {
    const history = getScanHistory()
    history.push({
      ...scanData,
      id: Date.now(),
      timestamp: new Date().toISOString(),
    })
    saveToLocalStorage('scanHistory', history)
    return true
  } catch (error) {
    console.error('Error adding to scan history:', error)
    return false
  }
}
