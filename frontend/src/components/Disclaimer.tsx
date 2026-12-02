import { ShieldAlert } from 'lucide-react'

interface DisclaimerProps {
  message?: string
}

export default function Disclaimer({
  message,
}: DisclaimerProps) {
  return (
    <aside className="rounded-xl border border-[#d5e3da] bg-[#eaf1ec] p-5">
      <div className="flex items-start gap-3">
        <ShieldAlert
          size={21}
          className="mt-0.5 shrink-0 text-[#426b58]"
        />

        <div>
          <h2 className="text-sm font-semibold text-[#365b4c]">
            Important information
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[#526c60]">
            {message ||
              'This educational prototype uses a machine learning model trained on synthetic data. Confidence scores are not clinically validated probabilities. It does not provide medical diagnoses.'}
          </p>

          <p className="mt-3 text-xs leading-relaxed text-[#526c60]">
            Consult a qualified healthcare professional for medical advice.
            For severe or emergency symptoms, seek immediate medical care.
          </p>
        </div>
      </div>
    </aside>
  )
}
