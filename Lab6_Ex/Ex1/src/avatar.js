import multer from 'multer'

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024
const PNG_SIGNATURE = Buffer.from('89504e470d0a1a0a', 'hex')
const JPEG_SIGNATURE = Buffer.from('ffd8ff', 'hex')

export const receiveAvatar = multer({
  storage: multer.memoryStorage(),
  // The parser signals the limit when it reaches it, so allow one byte to detect overflow.
  limits: { fileSize: MAX_AVATAR_BYTES + 1, files: 1, fields: 0 },
}).single('avatar')

export function detectAvatarType(buffer) {
  if (buffer.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) return 'image/png'
  if (buffer.subarray(0, JPEG_SIGNATURE.length).equals(JPEG_SIGNATURE)) return 'image/jpeg'
  if (buffer.length >= 16 && buffer.toString('latin1', 0, 4) === 'RIFF' &&
      buffer.toString('latin1', 8, 12) === 'WEBP' &&
      ['VP8 ', 'VP8L', 'VP8X'].includes(buffer.toString('latin1', 12, 16))) return 'image/webp'
  return null
}
