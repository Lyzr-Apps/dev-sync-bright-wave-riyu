'use client'

import { useState, useMemo } from 'react'
import { FiSearch, FiFilter, FiCalendar, FiClock, FiUsers, FiChevronRight } from 'react-icons/fi'
import { HiOutlineDocumentText } from 'react-icons/hi'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Meeting {
  id: string
  title: string
  date: string
  time: string
  duration: string
  participants: string[]
  status: 'unprocessed' | 'processed' | 'scheduled'
  report?: any
}

interface MeetingHistoryProps {
  meetings: Meeting[]
  onSelectMeeting: (meeting: Meeting) => void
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

export default function MeetingHistory({ meetings, onSelectMeeting }: MeetingHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [sortOrder, setSortOrder] = useState<string>('newest')

  const filtered = useMemo(() => {
    let list = meetings.filter((m) => {
      const matchesSearch = !searchQuery || m.title.toLowerCase().includes(searchQuery.toLowerCase()) || m.participants.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchesStatus = statusFilter === 'all' || m.status === statusFilter
      return matchesSearch && matchesStatus
    })
    if (sortOrder === 'oldest') {
      list = [...list].reverse()
    }
    return list
  }, [meetings, searchQuery, statusFilter, sortOrder])

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-6 py-4 border-b border-border">
        <h1 className="text-lg font-semibold text-foreground">Meeting History</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Browse and search all past meetings</p>
      </div>

      <div className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input placeholder="Search by title or participant..." className="pl-8 h-8 text-xs bg-secondary border-border" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36 h-8 text-xs bg-secondary border-border">
              <FiFilter className="w-3 h-3 mr-1" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="unprocessed">Unprocessed</SelectItem>
              <SelectItem value="processed">Processed</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortOrder} onValueChange={setSortOrder}>
            <SelectTrigger className="w-32 h-8 text-xs bg-secondary border-border">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <p className="text-xs text-muted-foreground">{filtered.length} meeting{filtered.length !== 1 ? 's' : ''} found</p>

        {filtered.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="p-8 text-center">
              <HiOutlineDocumentText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-foreground font-medium mb-1">No meetings found</p>
              <p className="text-xs text-muted-foreground">Try adjusting your search or filters.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((meeting) => {
              const hasReport = !!meeting.report
              const summary = hasReport ? (meeting.report?.summary?.overall_summary ?? '') : ''
              const previewText = summary.length > 120 ? summary.slice(0, 120) + '...' : summary

              return (
                <Card key={meeting.id} className="bg-card border-border hover:bg-secondary/30 transition-colors cursor-pointer" onClick={() => onSelectMeeting(meeting)}>
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-medium text-foreground truncate">{meeting.title}</h3>
                          {getStatusBadge(meeting.status)}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-1.5">
                          <span className="flex items-center gap-1"><FiCalendar className="w-3 h-3" />{meeting.date}</span>
                          <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{meeting.time}</span>
                          <span className="flex items-center gap-1"><FiUsers className="w-3 h-3" />{meeting.participants.length} participants</span>
                          <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{meeting.duration}</span>
                        </div>
                        {previewText && (
                          <p className="text-[11px] text-muted-foreground leading-relaxed">{previewText}</p>
                        )}
                        {hasReport && (
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[10px] text-muted-foreground">{Array.isArray(meeting.report?.action_items) ? meeting.report.action_items.length : 0} action items</span>
                            <span className="text-[10px] text-muted-foreground">{Array.isArray(meeting.report?.summary?.decisions) ? meeting.report.summary.decisions.length : 0} decisions</span>
                            <span className="text-[10px] text-muted-foreground">{Array.isArray(meeting.report?.summary?.blockers) ? meeting.report.summary.blockers.length : 0} blockers</span>
                          </div>
                        )}
                      </div>
                      <FiChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
