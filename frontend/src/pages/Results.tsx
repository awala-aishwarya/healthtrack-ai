import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  FileSearch,
  AlertCircle,
} from 'lucide-react'

import Disclaimer from '../components/Disclaimer'
import PredictionCard from '../components/PredictionCard'
import { saveResult } from '../utils/storage'
import type { PredictionResponse } from '../types'

export default function Results() {
  const location = useLocation()

  const result = (
    location.state as {
      result?: PredictionResponse
    } | null
  )?.result

  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')

  function handleSave() {
    if (!result) {
      return
    }

    setSaveError('')

    try {
      saveResult(result)
      setSaved(true)
    } catch {
      setSaveError(
        'Unable to save results. Please check your browser storage settings.',
      )
    }
  }

  if (!result || !result.predictions?.length) {
    return (
      <section className="mx-auto max-w-lg rounded-2xl border border-[#dce5df] bg-white p-10 text-center shadow-sm">
        <FileSearch
          size={44}
          className="mx-auto mb-5 text-[#71847b]"
        />

        <h1 className="text-2xl font-bold text-[#173c34]">
          No assessment results
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#71847b]">
          Complete a symptom assessment to view your
          potential conditions.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#145b50] px-5 py-3 text-sm font-semibold text-white"
        >
          Start assessment
          <ArrowRight size={17} />
        </Link>
      </section>
    )
  }

  return (
    <div>
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#145b50] hover:underline"
      >
        <ArrowLeft size={17} />
        Back to symptom checker
      </Link>

      <section className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#173c34] sm:text-4xl">
          Your assessment results
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#71847b] sm:text-base">
          Potential conditions ranked by model confidence
          based on your selected symptoms.
        </p>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[1.8fr_1fr]">
        <div>
          <section className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-xl font-semibold text-[#173c34]">
              Potential conditions
            </h2>

            <p className="mb-6 mt-2 text-sm text-[#71847b]">
              Top {result.predictions.length} model predictions
            </p>

            <div className="space-y-4">
              {result.predictions.map((prediction, index) => (
                <PredictionCard
                  key={prediction.condition}
                  prediction={prediction}
                  rank={index + 1}
                />
              ))}
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#71847b]">
              Only the highest-ranked conditions are displayed.
              Their confidence scores may not add up to 100%.
            </p>
          </section>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saved}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#145b50] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#104b42] disabled:opacity-75"
            >
              {saved ? (
                <>
                  <CheckCircle2 size={18} />
                  Results saved
                </>
              ) : (
                <>
                  <Bookmark size={18} />
                  Save results
                </>
              )}
            </button>

            <Link
              to="/"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#b5c6bd] bg-white px-5 py-3.5 text-sm font-semibold text-[#145b50] hover:bg-[#eaf1ec]"
            >
              New assessment
              <ArrowRight size={18} />
            </Link>
          </div>

          {saved && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-[#d5e3da] bg-[#eaf1ec] p-4 text-sm text-[#365b4c]"
            >
              Results saved on this browser.{' '}
              <Link
                to="/saved"
                className="font-semibold underline"
              >
                View saved results
              </Link>
            </div>
          )}

          {saveError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={18} className="shrink-0" />
              {saveError}
            </div>
          )}

          <p className="mt-3 text-xs leading-relaxed text-[#71847b]">
            Saving is optional. Results are stored locally in
            this browser. Avoid saving sensitive personal
            health information on shared devices.
          </p>
        </div>

        <div className="space-y-5">
          <section className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <ClipboardList
                size={20}
                className="text-[#145b50]"
              />

              <h2 className="font-semibold text-[#173c34]">
                Your symptoms
              </h2>
            </div>

            <p className="mb-4 mt-2 text-sm text-[#71847b]">
              {result.symptoms.length} symptoms assessed
            </p>

            <div className="flex flex-wrap gap-2">
              {result.symptoms.map((symptom) => (
                <span
                  key={symptom}
                  className="rounded-lg bg-[#e6f2ed] px-3 py-2 text-sm capitalize text-[#145b50]"
                >
                  {symptom.replaceAll('_', ' ')}
                </span>
              ))}
            </div>
          </section>

          <Disclaimer message={result.disclaimer} />
        </div>
      </div>
    </div>
  )
}
