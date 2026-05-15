const API_BASE_URL = "http://127.0.0.1:8000"

export async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
  })

  if (!response.ok) {
    let message = "Request failed"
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