import {
  BookOpenCheck,
  CheckCheck,
  FileSearch,
  PenLine,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react'
import type { ResearchResponse } from '../types/research'

const agents = [
  { name: 'Supervisor', role: 'Routes the workflow', icon: ScanSearch },
  { name: 'Researcher', role: 'Collects web sources', icon: FileSearch },
  { name: 'Analyst', role: 'Synthesizes findings', icon: BookOpenCheck },
  { name: 'Fact checker', role: 'Checks claims against evidence', icon: CheckCheck },
  { name: 'Writer', role: 'Assembles the report', icon: PenLine },
]

interface ResearchContextPanelProps {
  result: ResearchResponse | null
}

export function ResearchContextPanel({ result }: ResearchContextPanelProps) {
  return (
    <aside className="context-panel" aria-label="Research context">
      <section className="context-section">
        <div className="context-kicker">Workflow design</div>
        <h2>Five-agent research chain</h2>
        <p className="context-description">
          The existing LangGraph workflow coordinates each stage through shared research state.
        </p>
        <ol className="pipeline-list">
          {agents.map(({ name, role, icon: Icon }, index) => (
            <li className="pipeline-step" key={name}>
              <span className="pipeline-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="pipeline-icon">
                <Icon size={15} aria-hidden="true" />
              </span>
              <span className="pipeline-copy">
                <strong>{name}</strong>
                <span>{role}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="pipeline-note">
          <span className="static-marker" aria-hidden="true" />
          Workflow map · not live agent telemetry
        </div>
      </section>

      <section className="context-section evidence-context">
        <div className="context-kicker">Evidence record</div>
        {result ? (
          <>
            <h2>{result.sources.length} preserved sources</h2>
            <p className="context-description evidence-topic">{result.topic}</p>
            <div className="evidence-status">
              <ShieldCheck size={15} aria-hidden="true" />
              {result.sources.length > 0
                ? 'References attached to this brief'
                : 'No sources returned for this brief'}
            </div>
          </>
        ) : (
          <>
            <h2>Evidence follows the inquiry</h2>
            <p className="context-description">
              Source counts and references appear here after a completed investigation.
            </p>
          </>
        )}
      </section>

      <div className="context-footnote">
        Recent investigations are held in this browser session only. They are not saved to a
        backend library.
      </div>
    </aside>
  )
}
