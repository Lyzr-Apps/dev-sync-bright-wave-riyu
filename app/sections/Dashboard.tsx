'use client'

import { FiCalendar, FiClock, FiUsers, FiCheckCircle, FiPlay, FiChevronRight, FiSearch, FiFilter } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useState, useMemo } from 'react'

export interface Meeting {
  id: string
  title: string
  date: string
  time: string
  duration: string
  participants: string[]
  status: 'unprocessed' | 'processed' | 'scheduled'
  transcript?: string
  report?: any
}

interface DashboardProps {
  meetings: Meeting[]
  processingMeetingId: string | null
  onProcessMeeting: (meeting: Meeting) => void
  onSelectMeeting: (meeting: Meeting) => void
  activeAgentId: string | null
}

function getStatusBadge(status: Meeting['status']) {
  switch (status) {
    case 'unprocessed':
      return <Badge variant="secondary" className="text-[10px] font-medium">Unprocessed</Badge>
    case 'processed':
      return <Badge className="text-[10px] font-medium bg-[hsl(193,43%,65%)]/20 text-[hsl(193,43%,65%)] border-0 hover:bg-[hsl(193,43%,65%)]/20">Processed</Badge>
    case 'scheduled':
      return <Badge className="text-[10px] font-medium bg-[hsl(92,28%,60%)]/20 text-[hsl(92,28%,60%)] border-0 hover:bg-[hsl(92,28%,60%)]/20">Scheduled</Badge>
    default:
      return null
  }
}

export default function Dashboard({ meetings, processingMeetingId, onProcessMeeting, onSelectMeeting, activeAgentId }: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filtered = useMemo(() => {
    return meetings.filter((m) => {
      const matchesSearch = !searchQuery || m.title.toLowerCase().includes(searchQuery.toLowerCase()) || m.participants.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchesStatus = statusFilter === 'all' || m.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [meetings, searchQuery, statusFilter])

  const upcomingMeetings = filtered.filter((m) => m.status === 'unprocessed')
  const recentMeetings = filtered.filter((m) => m.status !== 'unprocessed')

  const totalMeetings = meetings.length
  const processedCount = meetings.filter((m) => m.status === 'processed' || m.status === 'scheduled').length
  const scheduledCount = meetings.filter((m) => m.status === 'scheduled').length
  const pendingCount = meetings.filter((m) => m.status === 'unprocessed').length

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Meeting intelligence overview</p>
        </div>
        {activeAgentId && (
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-xs text-muted-foreground">Processing...</span>
          </div>
        )}
      </div>

      <div className="p-6 space-y-5">
        <div className="grid grid-cols-4 gap-3">
          <Card className="bg-card border-border">
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Total Meetings</span>
                <FiCalendar className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <p className="text-xl font-semibold text-foreground">{totalMeetings}</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Processed</span>
                <FiCheckCircle className="w-3.5 h-3.5 text-[hsl(193,43%,65%)]" />
              </div>
              <p className="text-xl font-semibold text-foreground">{processedCount}</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Scheduled</span>
                <FiClock className="w-3.5 h-3.5 text-[hsl(92,28%,60%)]" />
              </div>
              <p className="text-xl font-semibold text-foreground">{scheduledCount}</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Pending</span>
                <FiPlay className="w-3.5 h-3.5 text-[hsl(14,51%,60%)]" />
              </div>
              <p className="text-xl font-semibold text-foreground">{pendingCount}</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input placeholder="Search meetings..." className="pl-8 h-8 text-xs bg-secondary border-border" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36 h-8 text-xs bg-secondary border-border">
              <FiFilter className="w-3 h-3 mr-1" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="unprocessed">Unprocessed</SelectItem>
              <SelectItem value="processed">Processed</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {upcomingMeetings.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Unprocessed Meetings</h2>
            <div className="space-y-2">
              {upcomingMeetings.map((meeting) => {
                const isProcessing = processingMeetingId === meeting.id
                return (
                  <Card key={meeting.id} className="bg-card border-border">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-medium text-foreground truncate">{meeting.title}</h3>
                            {getStatusBadge(meeting.status)}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><FiCalendar className="w-3 h-3" />{meeting.date}</span>
                            <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{meeting.time}</span>
                            <span className="flex items-center gap-1"><FiUsers className="w-3 h-3" />{meeting.participants.length} participants</span>
                            <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{meeting.duration}</span>
                          </div>
                        </div>
                        <Button size="sm" className="h-7 text-xs ml-3 bg-accent text-accent-foreground hover:bg-accent/80" onClick={() => onProcessMeeting(meeting)} disabled={isProcessing}>
                          {isProcessing ? (
                            <><span className="w-3 h-3 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin mr-1.5" />Analyzing...</>
                          ) : (
                            <><FiPlay className="w-3 h-3 mr-1" />Process</>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Recent Meetings</h2>
          {recentMeetings.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="p-6 text-center">
                <p className="text-xs text-muted-foreground">No processed meetings yet. Process a meeting to see results here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {recentMeetings.map((meeting) => (
                <Card key={meeting.id} className="bg-card border-border hover:bg-secondary/30 transition-colors cursor-pointer" onClick={() => onSelectMeeting(meeting)}>
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-medium text-foreground truncate">{meeting.title}</h3>
                          {getStatusBadge(meeting.status)}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><FiCalendar className="w-3 h-3" />{meeting.date}</span>
                          <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{meeting.time}</span>
                          <span className="flex items-center gap-1"><FiUsers className="w-3 h-3" />{meeting.participants.length}</span>
                        </div>
                      </div>
                      <FiChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
