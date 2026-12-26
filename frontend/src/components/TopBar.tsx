import { BookOpen, CircleHelp, LayoutDashboard, PanelLeft } from 'lucide-react'
import type { ConnectionState, WorkspaceView } from '../types/workspace'

interface TopBarProps {
  activeView: WorkspaceView
  connectionState: ConnectionState
  sidebarVisible: boolean
  onNavigate: (view: WorkspaceView) => void
  onToggleSidebar: () => void
}

const navigation: {
  view: WorkspaceView
  label: string
  icon: typeof LayoutDashboard
}[] = [
  { view: 'overview', label: 'Workspace', icon: LayoutDashboard },
  { view: 'library', label: 'Research library', icon: BookOpen },
  { view: 'about', label: 'About', icon: CircleHelp },
]

const connectionLabels: Record<ConnectionState, string> = {
  checking: 'Checking API',
  online: 'API connected',
  offline: 'API unavailable',
}

export function TopBar({
  activeView,
  connectionState,
  sidebarVisible,
  onNavigate,
  onToggleSidebar,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-brand-area">
        <button
          className="sidebar-toggle"
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
          aria-expanded={sidebarVisible}
          aria-controls="workspace-sidebar"
          title={sidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
        >
          <PanelLeft size={17} aria-hidden="true" />
        </button>
        <a
          className="topbar-brand"
          href="#workspace"
          onClick={(event) => {
            event.preventDefault()
            onNavigate('overview')
          }}
          aria-label="ResearchX workspace"
        >
          <span className="brand-mark" aria-hidden="true">
            RX
          </span>
          <span className="brand-name">Research<span>X</span></span>
        </a>
      </div>

      <nav className="topbar-navigation" aria-label="Workspace navigation">
        {navigation.map(({ view, label, icon: Icon }) => (
          <button
            key={view}
            className={`topbar-nav-item ${activeView === view || (view === 'overview' && activeView === 'results') ? 'topbar-nav-item-active' : ''}`}
            type="button"
            onClick={() => onNavigate(view)}
            aria-current={
              activeView === view || (view === 'overview' && activeView === 'results')
                ? 'page'
                : undefined
            }
          >
            <Icon size={15} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div
        className={`connection-status connection-${connectionState}`}
        role="status"
        aria-label={`Backend ${connectionState === 'online' ? 'connected' : connectionState === 'offline' ? 'unavailable' : 'connection check in progress'}`}
      >
        <span className="connection-indicator" aria-hidden="true" />
        <span>{connectionLabels[connectionState]}</span>
      </div>
    </header>
  )
}
