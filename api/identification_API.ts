export interface IdentificationResult {
  matched: boolean
  name: string
  distance: number
  threshold: number
  face_box?: {
    x: number
    y: number
    w: number
    h: number
  }
}

export async function identifyImage(file: Blob): Promise<IdentificationResult> {
  const formData = new FormData()
  formData.append("file", file, "capture.jpg")

  const response = await fetch("http://127.0.0.1:8000/identification/identify", {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    let message = "Identification failed"
    try {
      const errorData = await response.json()
      message = errorData.detail || message
    } catch {
      // ignore
    }
    throw new Error(message)
  }

  return response.json()
}