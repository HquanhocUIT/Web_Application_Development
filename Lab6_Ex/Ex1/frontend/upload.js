export async function uploadAttachment(file, idToken, onUploadStart) {
  let signing
  try {
    signing = await fetch('/api/v1/uploads/sign', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ contentType: file.type, size: file.size }),
    })
  } catch {
    throw new Error('Không kết nối được với signing API.')
  }
  const policy = await signing.json().catch(() => null)
  if (!signing.ok) {
    throw new Error(policy?.error || `Không thể lấy chữ ký tải tệp (${signing.status}).`)
  }
  if (policy?.method !== 'POST' || !policy.url || !policy.fields || !policy.imageUrl) {
    throw new Error('Signing API trả về dữ liệu upload không hợp lệ.')
  }

  const form = new FormData()
  for (const [name, value] of Object.entries(policy.fields)) {
    form.append(name, value)
  }
  form.append('file', file)
  onUploadStart()

  let storageResponse
  try {
    storageResponse = await fetch(policy.url, {
      method: 'POST',
      credentials: 'omit',
      body: form,
    })
  } catch {
    throw new Error('Không kết nối được với storage để tải tệp.')
  }
  if (!storageResponse.ok) {
    throw new Error(`Storage từ chối tải tệp (HTTP ${storageResponse.status}).`)
  }

  return policy.imageUrl
}
