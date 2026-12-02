import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  Eye,
  Trash2,
  AlertCircle,
} from 'lucide-react'

import {
  getSavedResults,
  deleteSavedResult,
  clearSavedResults,
} from '../utils/storage'
import type { SavedResult } from '../types'

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function SavedResults() {
  const navigate = useNavigate()

  const [results, setResults] = useState<SavedResult[]>([])
  const [error, setError] = useState('')
  const [initialized, setInitialized] = useState(false)

  if (!initialized) {
    try {
      setResults(getSavedResults())
    } catch {
      setError('Unable to access saved results.')
    }

    setInitialized(true)
  }

  function handleDelete(id: string) {
    setError('')

    try {
      deleteSavedResult(id)
      setResults(getSavedResults())
    } catch {
      setError('Unable to delete the saved result.')
    }
  }

  function handleClearAll() {
    const confirmed = window.confirm(
      'Are you sure you want to delete all saved results?',
    )

    if (!confirmed) {
      return
    }

    setError('')

    try {
      clearSavedResults()
      setResults([])
    } catch {
      setError('Unable to clear saved results.')
    }
  }

  return (
    <div>
      <section className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#173c34] sm:text-4xl">
            Saved results
          </h1>

          <p className="mt-3 text-sm text-[#71847b] sm:text-base">
            Review your previously saved symptom assessments.
          </p>
        </div>

        {results.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            <Trash2 size={16} />
            Clear all
          </button>
        )}
      </section>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {results.length === 0 ? (
        <section className="rounded-2xl border border-[#dce5df] bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e6f2ed] text-[#145b50]">
            <Bookmark size={30} />
          </div>

          <h2 className="text-xl font-semibold text-[#173c34]">
            No saved results yet
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#71847b]">
            Complete a symptom assessment and save your
            results to access them here later.
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#145b50] px-5 py-3 text-sm font-semibold text-white"
          >
            Start assessment
            <ArrowRight size={17} />
          </Link>
        </section>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {results.map((result) => (
            <article
              key={result.id}
              className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm"
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-xs text-[#71847b]">
                  <CalendarDays size={15} />
                  {formatDate(result.savedAt)}
                </span>

                <button
                  type="button"
                  aria-label="Delete saved assessment"
                  onClick={() => handleDelete(result.id)}
                  className="rounded-lg p-2 text-[#71847b] hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <h2 className="text-lg font-semibold text-[#173c34]">
                Symptom assessment
              </h2>

              <div className="mb-5 mt-3 flex flex-wrap gap-2">
                {result.symptoms.map((symptom) => (
                  <span
                    key={symptom}
                    className="rounded-md bg-[#e6f2ed] px-2.5 py-1.5 text-xs capitalize text-[#145b50]"
                  >
                    {symptom.replaceAll('_', ' ')}
                  </span>
                ))}
              </div>

              <div className="space-y-3 border-t border-[#e5ebe7] pt-4">
                {result.predictions.map((prediction) => (
                  <div
                    key={prediction.condition}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="text-[#40574d]">
                      {prediction.condition}
                    </span>

                    <span className="font-semibold tabular-nums text-[#145b50]">
                      {prediction.confidence.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate('/results', {
                    state: { result },
                  })
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-[#b5c6bd] px-4 py-3 text-sm font-semibold text-[#145b50] hover:bg-[#eaf1ec]"
              >
                <Eye size={17} />
                View full results
              </button>
            </article>
          ))}
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-[#71847b]">
        Saved assessments are stored locally in this browser
        and are not synchronized across devices. You can
        delete them at any time. Results are educational
        model predictions, not medical diagnoses.
      </p>
    </div>
  )
}
