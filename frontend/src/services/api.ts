import type {
  ApiErrorResponse,
  PredictionResponse,
  SymptomsResponse,
} from '../types'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'http://127.0.0.1:8000'

export const EMPTY_SYMPTOMS_MESSAGE =
  'Please enter at least one symptom'

export const PREDICTION_ERROR_MESSAGE =
  'Unable to predict conditions at this time'

async function request<T>(
  endpoint: string,
  options: RequestInit,
  fallbackMessage: string,
): Promise<T> {
  const controller = new AbortController()

  const timeout = window.setTimeout(
    () => controller.abort(),
    15000,
  )

  try {
    const response = await fetch(
      `${API_BASE_URL}${endpoint}`,
      {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      },
    )

    const data = await response.json()

    if (!response.ok) {
      const error = data as ApiErrorResponse

      throw new Error(
        typeof error?.message === 'string'
          ? error.message
          : fallbackMessage,
      )
    }

    return data as T
  } catch (error) {
    if (
      error instanceof TypeError ||
      error instanceof SyntaxError ||
      (error instanceof Error &&
        error.name === 'AbortError')
    ) {
      throw new Error(fallbackMessage, { cause: error })
    }

    if (error instanceof Error) {
      throw error
    }

    throw new Error(fallbackMessage, { cause: error })
  } finally {
    window.clearTimeout(timeout)
  }
}

export async function getSymptoms() {
  return request<SymptomsResponse>(
    '/api/symptoms',
    { method: 'GET' },
    'Unable to load symptoms. Please try again.',
  )
}

export async function predictConditions(
  symptoms: string[],
): Promise<PredictionResponse> {
  if (symptoms.length === 0) {
    throw new Error(EMPTY_SYMPTOMS_MESSAGE)
  }

  return request<PredictionResponse>(
    '/api/predict',
    {
      method: 'POST',
      body: JSON.stringify({ symptoms }),
    },
    PREDICTION_ERROR_MESSAGE,
  )
}
