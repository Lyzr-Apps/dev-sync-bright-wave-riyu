'use client'

import { FiGrid, FiList, FiSettings, FiCalendar } from 'react-icons/fi'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export type ViewType = 'dashboard' | 'detail' | 'history' | 'settings'

interface SidebarProps {
  currentView: ViewType
  onNavigate: (view: ViewType) => void
  pendingActionItems: number
  meetingsThisWeek: number
}

const NAV_ITEMS: { id: ViewType; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <FiGrid className="w-4 h-4" /> },
  { id: 'history', label: 'Meeting History', icon: <FiList className="w-4 h-4" /> },
  { id: 'settings', label: 'Settings', icon: <FiSettings className="w-4 h-4" /> },
]

export default function Sidebar({ currentView, onNavigate, pendingActionItems, meetingsThisWeek }: SidebarProps) {
  return (
    <aside className="w-56 min-h-screen bg-card border-r border-border flex flex-col shrink-0">
      <div className="px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
            <FiCalendar className="w-4 h-4 text-accent-foreground" />
          </div>
          <span className="font-semibold text-sm text-foreground tracking-tight">IntelliMeet</span>
        </div>
      </div>

      <Separator />

      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive = currentView === item.id || (item.id === 'dashboard' && currentView === 'detail')
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors ${isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <Separator />

      <div className="px-3 py-3 space-y-2">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium px-1">Quick Stats</div>
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground">This week</span>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{meetingsThisWeek}</Badge>
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground">Action items</span>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{pendingActionItems}</Badge>
        </div>
      </div>

      <Separator />

      <div className="px-3 py-3 space-y-1.5">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium px-1">Integrations</div>
        <div className="flex items-center gap-2 px-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[hsl(92,28%,60%)]" />
          <span className="text-xs text-muted-foreground">Google Calendar</span>
        </div>
        <div className="flex items-center gap-2 px-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[hsl(92,28%,60%)]" />
          <span className="text-xs text-muted-foreground">MS Teams</span>
        </div>
      </div>
    </aside>
  )
}
