import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Check,
  ClipboardList,
  LoaderCircle,
  Search,
  X,
} from 'lucide-react'

import Disclaimer from '../components/Disclaimer'
import {
  getSymptoms,
  predictConditions,
  EMPTY_SYMPTOMS_MESSAGE,
  PREDICTION_ERROR_MESSAGE,
} from '../services/api'
import type { Symptom } from '../types'

export default function SymptomChecker() {
  const navigate = useNavigate()

  const [symptoms, setSymptoms] = useState<Symptom[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    getSymptoms()
      .then((data) => {
        if (active) {
          setSymptoms(data.symptoms)
          setLoadError('')
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Unable to load symptoms. Please try again.',
          )
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [retryCount])

  const filteredSymptoms = symptoms.filter((symptom) =>
    symptom.label.toLowerCase().includes(
      search.trim().toLowerCase(),
    ),
  )

  const selectedSymptoms = symptoms.filter((symptom) =>
    selected.includes(symptom.id),
  )

  function toggleSymptom(id: string) {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    )

    setError('')
  }

  function clearSelection() {
    setSelected([])
    setError('')
  }

  function retryLoading() {
    setLoading(true)
    setLoadError('')
    setRetryCount((previous) => previous + 1)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (selected.length === 0) {
      setError(EMPTY_SYMPTOMS_MESSAGE)
      return
    }

    setSubmitting(true)

    try {
      const result = await predictConditions(selected)

      navigate('/results', {
        state: { result },
      })
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : PREDICTION_ERROR_MESSAGE,
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <section className="mb-9">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#d5e3da] bg-[#eaf1ec] px-3 py-1.5 text-xs font-semibold text-[#426b58]">
          <Activity size={14} />
          AI-powered symptom assessment
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#173c34] sm:text-4xl">
          Understand your symptoms.
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#71847b] sm:text-base">
          Select the symptoms you are experiencing to explore
          potential conditions using our machine learning model.
        </p>
      </section>

      <form
        onSubmit={handleSubmit}
        className="grid items-start gap-6 lg:grid-cols-[1.8fr_1fr]"
      >
        <section className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-[#173c34]">
              What are you experiencing?
            </h2>

            <p className="mt-2 text-sm text-[#71847b]">
              Select one or more symptoms from the list below.
            </p>
          </div>

          <div className="relative mb-5">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#84968d]"
            />

            <input
              type="search"
              aria-label="Search symptoms"
              placeholder="Search symptoms..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-xl border border-[#dce5df] bg-[#f8faf9] py-3 pl-11 pr-4 text-sm text-[#203b33] placeholder:text-[#84968d]"
            />
          </div>

          {loading ? (
            <div
              role="status"
              className="flex items-center justify-center gap-3 py-16 text-sm text-[#71847b]"
            >
              <LoaderCircle size={20} className="animate-spin" />
              Loading symptoms...
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
            >
              <p>{loadError}</p>

              <button
                type="button"
                onClick={retryLoading}
                className="mt-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#71847b]">
                  Available symptoms
                </span>

                <span className="text-xs text-[#71847b]">
                  {filteredSymptoms.length} of {symptoms.length}
                </span>
              </div>

              {filteredSymptoms.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#71847b]">
                  No matching symptoms found.
                </p>
              ) : (
                <div className="grid max-h-[360px] grid-cols-1 gap-2 overflow-y-auto p-1 sm:grid-cols-2">
                  {filteredSymptoms.map((symptom) => {
                    const isSelected = selected.includes(symptom.id)

                    return (
                      <button
                        key={symptom.id}
                        type="button"
                        aria-pressed={isSelected}
                        disabled={submitting}
                        onClick={() => toggleSymptom(symptom.id)}
                        className={`flex items-center gap-3 rounded-lg border px-3 py-3 text-left text-sm transition-colors ${
                          isSelected
                            ? 'border-[#6b9e8c] bg-[#e6f2ed] font-medium text-[#145b50]'
                            : 'border-[#dce5df] bg-white text-[#40574d] hover:border-[#83b6a4] hover:bg-[#f8faf9]'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            isSelected
                              ? 'border-[#145b50] bg-[#145b50] text-white'
                              : 'border-[#b5c6bd] bg-white'
                          }`}
                        >
                          {isSelected && <Check size={12} />}
                        </span>

                        {symptom.label}
                      </button>
                    )
                  })}
                </div>
              )}
            </>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle size={18} className="shrink-0" />
              {error}
            </div>
          )}

          <div className="mt-6 border-t border-[#e5ebe7] pt-5">
            <button
              type="submit"
              disabled={loading || submitting || Boolean(loadError)}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#145b50] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#104b42] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Analyzing symptoms...
                </>
              ) : (
                <>
                  Analyze symptoms
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <ClipboardList size={20} className="text-[#145b50]" />

              <h2 className="font-semibold text-[#173c34]">
                Selected symptoms
              </h2>
            </div>

            <div className="mb-5 mt-3 flex items-center justify-between">
              <span
                aria-live="polite"
                className="text-sm text-[#71847b]"
              >
                {selected.length} symptom{selected.length !== 1 ? 's' : ''} selected
              </span>

              {selected.length > 0 && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={clearSelection}
                  className="text-xs font-semibold text-[#145b50] hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            {selectedSymptoms.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#dce5df] bg-[#f8faf9] px-4 py-8 text-center">
                <ClipboardList
                  size={28}
                  className="mx-auto mb-3 text-[#9bada4]"
                />

                <p className="text-sm text-[#71847b]">
                  No symptoms selected yet.
                </p>

                <p className="mt-1 text-xs text-[#84968d]">
                  Your selections will appear here.
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedSymptoms.map((symptom) => (
                  <span
                    key={symptom.id}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#e6f2ed] px-3 py-2 text-sm text-[#145b50]"
                  >
                    {symptom.label}

                    <button
                      type="button"
                      disabled={submitting}
                      aria-label={`Remove ${symptom.label}`}
                      onClick={() => toggleSymptom(symptom.id)}
                      className="rounded p-0.5 hover:bg-[#cce4d8]"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>

          <Disclaimer />
        </div>
      </form>
    </div>
  )
}
