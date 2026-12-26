import { useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileText,
  FlaskConical,
  ShieldCheck,
} from 'lucide-react'
import { MarkdownContent } from './MarkdownContent'
import type {
  ResearchResponse,
  ResearchSource,
  ResearchTab,
} from '../types/research'

interface ResearchResultsProps {
  result: ResearchResponse
}

const tabs: { id: ResearchTab; label: string }[] = [
  { id: 'report', label: 'Final report' },
  { id: 'research', label: 'Research findings' },
  { id: 'analysis', label: 'Analysis' },
  { id: 'fact_check', label: 'Fact checking' },
  { id: 'sources', label: 'Sources' },
]

function safeExternalUrl(value: string): string | null {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null
  } catch {
    return null
  }
}

function makeFileName(topic: string): string {
  const slug = topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)

  return `researchx-${slug || 'report'}.md`
}

function SourceCard({ source, index }: { source: ResearchSource; index: number }) {
  const href = safeExternalUrl(source.url)

  return (
    <article className="source-card">
      <div className="source-number">{String(index + 1).padStart(2, '0')}</div>
      <div className="source-main">
        <div className="source-title-row">
          <h3>{source.title || 'Untitled source'}</h3>
          {href ? (
            <a
              className="source-open"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${source.title || 'source'} in a new tab`}
            >
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ) : (
            <span className="source-open source-open-disabled" aria-hidden="true">
              <ArrowUpRight size={16} />
            </span>
          )}
        </div>
        {href ? (
          <a
            className="source-url"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {source.url}
          </a>
        ) : (
          <span className="source-url">{source.url}</span>
        )}
        {source.content && <p className="source-description">{source.content}</p>}
      </div>
    </article>
  )
}

export function ResearchResults({ result }: ResearchResultsProps) {
  const [activeTab, setActiveTab] = useState<ResearchTab>('report')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(result.final_report)
      setCopied(true)
      setCopyError(false)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopyError(true)
      setCopied(false)
    }
  }

  function downloadReport() {
    const file = new Blob([result.final_report], {
      type: 'text/markdown;charset=utf-8',
    })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = makeFileName(result.topic)
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  const reportTab = activeTab === 'report'

  return (
    <section
      className="results-section"
      id="research-results"
      aria-label="Research results"
    >
      <div className="results-heading">
        <div>
          <div className="results-kicker">
            <span className="result-check">
              <Check size={12} aria-hidden="true" />
            </span>
            Research complete
          </div>
          <h2>{result.topic}</h2>
          <p>
            Your report and supporting research are collected below.
            {result.sources.length > 0 &&
              ` ${result.sources.length} sources preserved.`}
          </p>
        </div>

        {reportTab && (
          <div className="report-actions">
            <button
              className="utility-button"
              type="button"
              onClick={copyReport}
              aria-label="Copy final report"
            >
              {copied ? (
                <Check size={15} aria-hidden="true" />
              ) : (
                <Copy size={15} aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy report'}</span>
            </button>
            <button
              className="utility-button utility-button-primary"
              type="button"
              onClick={downloadReport}
            >
              <Download size={15} aria-hidden="true" />
              <span>Download .md</span>
            </button>
          </div>
        )}
      </div>

      {copyError && (
        <p className="copy-error" role="status">
          Clipboard access was unavailable. You can still download the report.
        </p>
      )}

      <div className="results-card">
        <div className="results-tabs" role="tablist" aria-label="Research sections">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              className={`results-tab ${activeTab === tab.id ? 'results-tab-active' : ''}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls="research-tab-panel"
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.id === 'report' && <FileText size={15} aria-hidden="true" />}
              {tab.id === 'sources' && <ArrowUpRight size={15} aria-hidden="true" />}
              {tab.id === 'fact_check' && <ShieldCheck size={15} aria-hidden="true" />}
              {tab.id === 'research' && <FlaskConical size={15} aria-hidden="true" />}
              <span>{tab.label}</span>
              {tab.id === 'sources' && (
                <span className="tab-count">{result.sources.length}</span>
              )}
            </button>
          ))}
        </div>

        <div
          className="results-panel"
          id="research-tab-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          tabIndex={0}
        >
          {activeTab === 'report' && (
            <div className="report-content">
              <div className="report-label">Executive summary &amp; full report</div>
              <MarkdownContent content={result.final_report} />
            </div>
          )}
          {activeTab === 'research' && (
            <div className="report-content">
              <div className="report-label">Collected findings</div>
              <MarkdownContent content={result.research} />
            </div>
          )}
          {activeTab === 'analysis' && (
            <div className="report-content">
              <div className="report-label">Research analysis</div>
              <MarkdownContent content={result.analysis} />
            </div>
          )}
          {activeTab === 'fact_check' && (
            <div className="report-content">
              <div className="report-label">Claim verification</div>
              <MarkdownContent content={result.fact_check} />
            </div>
          )}
          {activeTab === 'sources' && (
            <div className="sources-content">
              <div className="sources-intro">
                <div>
                  <div className="report-label">Preserved references</div>
                  <h3>Sources behind this research</h3>
                </div>
                <span className="sources-total">{result.sources.length} total</span>
              </div>
              {result.sources.length > 0 ? (
                <div className="source-list">
                  {result.sources.map((source, index) => (
                    <SourceCard
                      key={`${source.url}-${index}`}
                      source={source}
                      index={index}
                    />
                  ))}
                </div>
              ) : (
                <p className="empty-copy">No sources were returned for this research.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
