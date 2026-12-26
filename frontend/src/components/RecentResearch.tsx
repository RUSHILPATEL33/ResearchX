import { ArrowUpRight } from 'lucide-react'
import type { ResearchHistoryItem } from '../types/research'

interface RecentResearchProps {
  items: ResearchHistoryItem[]
  activeId: string | null
  disabled: boolean
  onSelect: (item: ResearchHistoryItem) => void
  showHeading?: boolean
  heading?: string
}

function formatHistoryDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function RecentResearch({
  items,
  activeId,
  disabled,
  onSelect,
  showHeading = true,
  heading = 'Recent research',
}: RecentResearchProps) {
  return (
    <section className="recent-research" aria-label={heading}>
      {showHeading && (
        <div className="recent-research-heading">
          <h2>{heading}</h2>
          <span>Current session</span>
        </div>
      )}
      {items.length > 0 ? (
        <ul className="recent-research-list">
          {items.map((item, index) => (
            <li key={item.id}>
              <button
                className={`recent-research-item ${activeId === item.id ? 'recent-research-item-active' : ''}`}
                type="button"
                onClick={() => onSelect(item)}
                disabled={disabled}
                aria-current={activeId === item.id ? 'page' : undefined}
                title={item.topic}
              >
                <span className="recent-index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="recent-entry-main">
                  <span className="recent-topic">{item.topic}</span>
                  <span className="recent-entry-meta">
                    <span>{item.result.sources.length} sources</span>
                    <time dateTime={item.completedAt}>
                      {formatHistoryDate(item.completedAt)}
                    </time>
                  </span>
                </span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="recent-research-empty">
          Completed briefs appear here during this session.
        </p>
      )}
    </section>
  )
}
