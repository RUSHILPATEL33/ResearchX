import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  FileClock,
  FilePlus2,
  ShieldCheck,
} from 'lucide-react'
import { LoadingState } from './components/LoadingState'
import { RecentResearch } from './components/RecentResearch'
import { ResearchContextPanel } from './components/ResearchContextPanel'
import { ResearchForm } from './components/ResearchForm'
import { ResearchResults } from './components/ResearchResults'
import { Sidebar } from './components/Sidebar'
import { TopBar } from './components/TopBar'
import { checkApiHealth, requestResearch, ResearchApiError } from './lib/api'
import type { ResearchHistoryItem, ResearchResponse } from './types/research'
import type { ConnectionState, WorkspaceView } from './types/workspace'
import './Workspace.css'

function App() {
  const [topic, setTopic] = useState('')
  const [result, setResult] = useState<ResearchResponse | null>(null)
  const [recentResearch, setRecentResearch] = useState<ResearchHistoryItem[]>([])
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null)
  const [activeView, setActiveView] = useState<WorkspaceView>('overview')
  const [sidebarVisible, setSidebarVisible] = useState(true)
  const [connectionState, setConnectionState] =
    useState<ConnectionState>('checking')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const requestInFlight = useRef(false)
  const historySequence = useRef(0)

  useEffect(() => {
    let active = true
    void checkApiHealth().then((connected) => {
      if (active) setConnectionState(connected ? 'online' : 'offline')
    })

    return () => {
      active = false
    }
  }, [])

  async function handleResearch(nextTopic: string) {
    if (requestInFlight.current) return

    requestInFlight.current = true
    setTopic(nextTopic)
    setResult(null)
    setErrorMessage(null)
    setActiveView('results')
    setIsLoading(true)

    try {
      const response = await requestResearch(nextTopic)
      const historyItem: ResearchHistoryItem = {
        id: `${Date.now()}-${++historySequence.current}`,
        topic: response.topic,
        completedAt: new Date().toISOString(),
        result: response,
      }

      setResult(response)
      setActiveHistoryId(historyItem.id)
      setRecentResearch((current) => [historyItem, ...current].slice(0, 6))
    } catch (error) {
      setErrorMessage(
        error instanceof ResearchApiError
          ? error.message
          : 'Research could not be completed. Please try again.',
      )
    } finally {
      requestInFlight.current = false
      setIsLoading(false)
    }
  }

  function startNewResearch() {
    if (requestInFlight.current) return

    setTopic('')
    setResult(null)
    setActiveHistoryId(null)
    setErrorMessage(null)
    setActiveView('overview')
    window.setTimeout(() => {
      document.getElementById('research-topic')?.focus()
    }, 0)
  }

  function openRecentResearch(item: ResearchHistoryItem) {
    if (requestInFlight.current) return

    setTopic(item.topic)
    setResult(item.result)
    setActiveHistoryId(item.id)
    setErrorMessage(null)
    setActiveView('results')
  }

  function navigateTo(view: WorkspaceView) {
    setActiveView(view)
    setErrorMessage(null)
  }

  function renderOverview() {
    return (
      <>
        <div className="page-heading overview-heading">
          <div className="page-kicker">RESEARCH WORKSPACE <span>01</span></div>
          <h1>Start with the question.</h1>
          <p>
            Investigate a subject, inspect the evidence, and keep the sources
            attached to the report.
          </p>
        </div>

        <section className="inquiry-panel" aria-labelledby="inquiry-title">
          <div className="inquiry-heading">
            <div>
              <div className="section-overline">New investigation</div>
              <h2 id="inquiry-title">What needs to be understood?</h2>
            </div>
            <span className="inquiry-type">Research brief</span>
          </div>
          <ResearchForm
            topic={topic}
            onTopicChange={setTopic}
            onSubmit={handleResearch}
            isLoading={isLoading}
          />
          {errorMessage && (
            <div className="error-banner" role="alert">
              <span className="error-mark" aria-hidden="true">!</span>
              <p>{errorMessage}</p>
            </div>
          )}
        </section>

        <div className="overview-lower">
          <section className="overview-history" id="recent-research">
            <div className="section-title-row">
              <div>
                <div className="section-overline">Session record</div>
                <h2>Recent investigations</h2>
              </div>
              <button
                className="text-action"
                type="button"
                onClick={() => navigateTo('recent')}
              >
                View all <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
            <RecentResearch
              items={recentResearch}
              activeId={activeHistoryId}
              disabled={isLoading}
              onSelect={openRecentResearch}
              showHeading={false}
              heading="Recent investigations"
            />
          </section>

          <section className="shortcut-panel" aria-labelledby="shortcuts-title">
            <div className="section-overline">Workspace</div>
            <h2 id="shortcuts-title">Go to</h2>
            <button type="button" onClick={() => navigateTo('library')}>
              <BookOpen size={16} aria-hidden="true" />
              <span>
                <strong>Research library</strong>
                <small>Browse completed briefs from this session</small>
              </span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => navigateTo('saved')}>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>
                <strong>Saved reports</strong>
                <small>Check what is available to keep</small>
              </span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </section>
        </div>
      </>
    )
  }

  function renderResearchLibrary(view: 'recent' | 'library') {
    const isLibrary = view === 'library'
    return (
      <>
        <div className="page-heading compact-page-heading">
          <div className="page-kicker">
            {isLibrary ? 'RESEARCH LIBRARY' : 'SESSION RECORD'} <span>02</span>
          </div>
          <h1>{isLibrary ? 'Research library' : 'Recent investigations'}</h1>
          <p>
            Completed briefs available in this browser session. This history is
            not persisted to the backend.
          </p>
        </div>
        <RecentResearch
          items={recentResearch}
          activeId={activeHistoryId}
          disabled={isLoading}
          onSelect={openRecentResearch}
          showHeading={false}
          heading="Session research"
        />
      </>
    )
  }

  function renderSavedReports() {
    return (
      <section className="empty-workspace">
        <div className="page-kicker">REPORT STORAGE <span>03</span></div>
        <div className="empty-workspace-icon">
          <FileClock size={20} aria-hidden="true" />
        </div>
        <h1>Saved reports are not enabled.</h1>
        <p>
          ResearchX does not currently have persistent report storage. Completed
          briefs remain available in Recent Research until this browser session ends.
        </p>
        <button
          className="inline-action"
          type="button"
          onClick={() => navigateTo('recent')}
        >
          View session research <ArrowRight size={15} aria-hidden="true" />
        </button>
      </section>
    )
  }

  function renderAbout() {
    return (
      <>
        <div className="page-heading compact-page-heading">
          <div className="page-kicker">ABOUT THE WORKSPACE <span>04</span></div>
          <h1>Research deeper. Verify every claim.</h1>
          <p>
            ResearchX turns a focused question into a source-linked report using
            its existing multi-agent research workflow.
          </p>
        </div>
        <section className="about-grid">
          <article>
            <div className="section-overline">Workflow</div>
            <h2>One coordinated research chain</h2>
            <p>
              A LangGraph supervisor routes work among the researcher, analyst,
              fact checker, and writer. They exchange findings through shared
              research state; the workflow returns the report and preserved sources.
            </p>
          </article>
          <article>
            <div className="section-overline">History</div>
            <h2>Session-scoped by design</h2>
            <p>
              Completed briefs are kept in page state for the current browser
              session. They are not written to a persistent research library.
            </p>
          </article>
        </section>
      </>
    )
  }

  function renderMainContent() {
    if (activeView === 'overview') return renderOverview()
    if (activeView === 'recent' || activeView === 'library') {
      return renderResearchLibrary(activeView)
    }
    if (activeView === 'saved') return renderSavedReports()
    if (activeView === 'about') return renderAbout()

    if (isLoading) return <LoadingState topic={topic} />
    if (result) {
      return (
        <ResearchResults result={result} key={activeHistoryId ?? 'current'} />
      )
    }
    return (
      <section className="empty-workspace" aria-live="polite" role="alert">
        <div className="page-kicker">INVESTIGATION</div>
        <h1>Research could not be completed.</h1>
        <p>{errorMessage ?? 'Return to the workspace and try again.'}</p>
        <button className="inline-action" type="button" onClick={startNewResearch}>
          <FilePlus2 size={15} aria-hidden="true" />
          New investigation
        </button>
      </section>
    )
  }

  return (
    <div className={`app-shell ${sidebarVisible ? '' : 'app-shell-sidebar-hidden'}`}>
      <TopBar
        activeView={activeView}
        connectionState={connectionState}
        sidebarVisible={sidebarVisible}
        onNavigate={navigateTo}
        onToggleSidebar={() => setSidebarVisible((visible) => !visible)}
      />
      <div className="workspace-layout">
        <Sidebar
          isVisible={sidebarVisible}
          activeView={activeView}
          onNavigate={navigateTo}
          onNewResearch={startNewResearch}
          isLoading={isLoading}
          recentResearch={recentResearch}
          activeHistoryId={activeHistoryId}
          onOpenResearch={openRecentResearch}
        />
        <main className="main-content" id="workspace">
          <div className="main-column">{renderMainContent()}</div>
        </main>
        <ResearchContextPanel result={result} />
      </div>
    </div>
  )
}

export default App
