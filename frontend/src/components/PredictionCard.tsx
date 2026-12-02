import type { ConditionPrediction } from '../types'

interface PredictionCardProps {
  prediction: ConditionPrediction
  rank: number
}

export default function PredictionCard({
  prediction,
  rank,
}: PredictionCardProps) {
  const confidence = Math.min(
    100,
    Math.max(0, prediction.confidence),
  )

  return (
    <article
      className={`rounded-xl border p-5 ${
        rank === 1
          ? 'border-[#9dbfaf] bg-[#edf5f0]'
          : 'border-[#dce5df] bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e0ece5] text-sm font-semibold text-[#145b50]">
            {rank}
          </span>

          <div>
            <h3 className="font-semibold text-[#173c34] sm:text-lg">
              {prediction.condition}
            </h3>

            <p className="mt-1 text-xs text-[#71847b]">
              {rank === 1
                ? 'Highest model confidence'
                : 'Potential condition'}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <span className="text-xl font-bold tabular-nums text-[#145b50]">
            {confidence.toFixed(2)}%
          </span>

          <p className="mt-1 text-xs text-[#71847b]">
            Confidence
          </p>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label={`${prediction.condition} model confidence`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={confidence}
        className="mt-5 h-2 overflow-hidden rounded-full bg-[#dfe8e2]"
      >
        <div
          className="h-full rounded-full bg-[#438175] transition-all duration-500"
          style={{ width: `${confidence}%` }}
        />
      </div>
    </article>
  )
}
