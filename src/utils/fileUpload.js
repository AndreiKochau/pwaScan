/**
 * Load image from file input
 */
export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file'))
      return
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      reject(new Error('File size exceeds 10MB limit'))
      return
    }

    const reader = new FileReader()

    reader.onload = (event) => {
      try {
        const result = event.target?.result
        if (typeof result === 'string') {
          resolve(result)
        } else {
          reject(new Error('Failed to read file'))
        }
      } catch (error) {
        reject(error)
      }
    }

    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }

    reader.readAsDataURL(file)
  })
}

/**
 * Compress image before processing
 */
export function compressImage(imageData, quality = 0.8, maxWidth = 1280, maxHeight = 720) {
  return new Promise((resolve, reject) => {
    const img = new Image()

    img.onload = () => {
      const canvas = document.createElement('canvas')
      let width = img.width
      let height = img.height

      // Calculate new dimensions while maintaining aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width
          width = maxWidth
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height
          height = maxHeight
        }
      }

      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, width, height)

      resolve(canvas.toDataURL('image/jpeg', quality))
    }

    img.onerror = () => {
      reject(new Error('Failed to load image'))
    }

    img.src = imageData
  })
}

/**
 * Get image metadata
 */
export async function getImageMetadata(imageData) {
  return new Promise((resolve, reject) => {
    const img = new Image()

    img.onload = () => {
      resolve({
        width: img.width,
        height: img.height,
        aspectRatio: img.width / img.height,
      })
    }

    img.onerror = () => {
      reject(new Error('Failed to load image'))
    }

    img.src = imageData
  })
}

/**
 * Validate if image looks like a passport
 */
export async function isLikelyPassport(imageData) {
  try {
    const metadata = await getImageMetadata(imageData)
    // Passport aspect ratio is typically between 0.6 and 0.8 (portrait orientation)
    const aspectRatio = metadata.aspectRatio
    const isValidAspectRatio = aspectRatio >= 0.6 && aspectRatio <= 0.8

    return isValidAspectRatio
  } catch {
    return false
  }
}
