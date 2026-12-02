export interface Symptom {
  id: string
  label: string
}

export interface ConditionPrediction {
  condition: string
  confidence: number
}

export interface PredictionResponse {
  success: boolean
  symptoms: string[]
  predictions: ConditionPrediction[]
  disclaimer: string
}

export interface SymptomsResponse {
  symptoms: Symptom[]
}

export interface SavedResult extends PredictionResponse {
  id: string
  savedAt: string
}

export interface ApiErrorResponse {
  success: false
  message: string
}
