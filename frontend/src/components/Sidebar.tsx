import {
  Bookmark,
  Clock3,
  FilePlus2,
  Info,
  LayoutDashboard,
  Library,
} from 'lucide-react'
import type { ResearchHistoryItem } from '../types/research'
import type { WorkspaceView } from '../types/workspace'

interface SidebarProps {
  isVisible: boolean
  activeView: WorkspaceView
  onNavigate: (view: WorkspaceView) => void
  onNewResearch: () => void
  isLoading: boolean
  recentResearch: ResearchHistoryItem[]
  activeHistoryId: string | null
  onOpenResearch: (item: ResearchHistoryItem) => void
}

const navigation: {
  view: WorkspaceView
  label: string
  icon: typeof LayoutDashboard
}[] = [
  { view: 'overview', label: 'Overview', icon: LayoutDashboard },
  { view: 'recent', label: 'Recent research', icon: Clock3 },
  { view: 'saved', label: 'Saved reports', icon: Bookmark },
  { view: 'library', label: 'Research library', icon: Library },
  { view: 'about', label: 'About ResearchX', icon: Info },
]

export function Sidebar({
  isVisible,
  activeView,
  onNavigate,
  onNewResearch,
  isLoading,
  recentResearch,
  activeHistoryId,
  onOpenResearch,
}: SidebarProps) {
  return (
    <aside
      className="sidebar"
      id="workspace-sidebar"
      hidden={!isVisible}
    >
      <div className="sidebar-section-label">Workspace</div>
      <button
        className="sidebar-new"
        type="button"
        onClick={onNewResearch}
        disabled={isLoading}
        aria-current={activeView === 'overview' ? 'page' : undefined}
        title="New investigation"
      >
        <FilePlus2 size={16} aria-hidden="true" />
        <span>New investigation</span>
      </button>

      <div className="sidebar-section-label sidebar-section-label-secondary">
        Research
      </div>
      <nav className="side-nav" aria-label="Research workspace">
        {navigation.map(({ view, label, icon: Icon }) => {
          const isActive =
            activeView === view || (view === 'overview' && activeView === 'results')

          return (
            <button
              key={view}
              className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
              type="button"
              onClick={() => onNavigate(view)}
              aria-current={isActive ? 'page' : undefined}
              title={label}
            >
              <Icon size={16} aria-hidden="true" />
              <span className="nav-label">{label}</span>
            </button>
          )
        })}
      </nav>

      <section
        className="sidebar-recent"
        aria-label="Recent research in this session"
      >
        <div className="sidebar-recent-heading">
          <span>Recent research</span>
          <button type="button" onClick={() => onNavigate('recent')}>
            All
          </button>
        </div>
        {recentResearch.length > 0 ? (
          <ul>
            {recentResearch.slice(0, 4).map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={activeHistoryId === item.id ? 'sidebar-recent-active' : ''}
                  onClick={() => onOpenResearch(item)}
                  disabled={isLoading}
                  aria-current={activeHistoryId === item.id ? 'page' : undefined}
                  title={item.topic}
                >
                  {item.topic}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>Session history is empty.</p>
        )}
      </section>

      <div className="sidebar-bottom">
        <span>Evidence-led inquiry</span>
        <span>Research deeper. Verify every claim.</span>
      </div>
    </aside>
  )
}
