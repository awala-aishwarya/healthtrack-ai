import type {
  PredictionResponse,
  SavedResult,
} from '../types'

const STORAGE_KEY = 'healthtrack_ai_saved_results'

function isSavedResult(value: unknown): value is SavedResult {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const item = value as Partial<SavedResult>

  return (
    typeof item.id === 'string' &&
    typeof item.savedAt === 'string' &&
    Number.isFinite(Date.parse(item.savedAt)) &&
    item.success === true &&
    typeof item.disclaimer === 'string' &&
    Array.isArray(item.symptoms) &&
    item.symptoms.length > 0 &&
    item.symptoms.every(
      (symptom) => typeof symptom === 'string',
    ) &&
    Array.isArray(item.predictions) &&
    item.predictions.length >= 3 &&
    item.predictions.every(
      (prediction) =>
        prediction !== null &&
        typeof prediction === 'object' &&
        typeof prediction.condition === 'string' &&
        typeof prediction.confidence === 'number' &&
        Number.isFinite(prediction.confidence) &&
        prediction.confidence >= 0 &&
        prediction.confidence <= 100,
    )
  )
}

export function getSavedResults(): SavedResult[] {
  const stored = localStorage.getItem(STORAGE_KEY)

  if (!stored) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(stored)

    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isSavedResult)
  } catch {
    return []
  }
}

export function saveResult(
  result: PredictionResponse,
): SavedResult {
  const savedResults = getSavedResults()

  const existing = savedResults.find(
    (item) =>
      JSON.stringify([...item.symptoms].sort()) ===
        JSON.stringify([...result.symptoms].sort()) &&
      JSON.stringify(item.predictions) ===
        JSON.stringify(result.predictions),
  )

  if (existing) {
    return existing
  }

  const savedResult: SavedResult = {
    ...result,
    id: crypto.randomUUID(),
    savedAt: new Date().toISOString(),
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([savedResult, ...savedResults]),
  )

  return savedResult
}

export function deleteSavedResult(id: string): void {
  const updated = getSavedResults().filter(
    (item) => item.id !== id,
  )

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updated),
  )
}

export function clearSavedResults(): void {
  localStorage.removeItem(STORAGE_KEY)
}
