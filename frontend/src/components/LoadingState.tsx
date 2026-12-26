import { LoaderCircle, ShieldCheck } from 'lucide-react'

interface LoadingStateProps {
  topic: string
}

export function LoadingState({ topic }: LoadingStateProps) {
  return (
    <section className="loading-card" aria-live="polite" aria-busy="true">
      <div className="loading-emblem">
        <LoaderCircle className="loading-spinner" size={24} aria-hidden="true" />
      </div>
      <div className="loading-copy">
        <span className="loading-label">Research in progress</span>
        <h2>Research is underway</h2>
        <p>
          ResearchX is gathering sources, analyzing findings, and checking
          claims. Your report will appear when the full review is complete.
        </p>
        <div className="loading-topic">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>{topic}</span>
        </div>
      </div>
    </section>
  )
}
