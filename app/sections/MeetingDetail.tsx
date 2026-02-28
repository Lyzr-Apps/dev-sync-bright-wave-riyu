'use client'

import React, { useState } from 'react'
import { FiChevronRight, FiSend, FiEdit2, FiCheckCircle, FiAlertTriangle, FiClock, FiUsers, FiCalendar, FiX } from 'react-icons/fi'
import { HiOutlineDocumentText, HiOutlineLightBulb } from 'react-icons/hi'
import { BiTargetLock } from 'react-icons/bi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export interface MeetingReport {
  summary: {
    overall_summary: string
    decisions: { decision: string; made_by: string }[]
    discussion_points: { topic: string; details: string }[]
    blockers: { blocker: string; raised_by: string; severity: string }[]
    key_outcomes: { outcome: string; impact: string }[]
  }
  action_items: { task: string; assignee: string; deadline: string; priority: string; status: string; context: string }[]
  total_items: number
  attendance: {
    participants: { name: string; speaking_time_minutes: number; speaking_time_percentage: number; engagement_score: number; attended: boolean; join_time: string; leave_time: string }[]
    total_participants: number
    meeting_duration_minutes: number
    average_engagement: number
  }
}

export interface FollowUpResult {
  scheduled_meetings: { title: string; date: string; time: string; participants: string[]; calendar_event_id: string }[]
  reminders_sent: { assignee: string; task: string; deadline: string; message_sent: boolean; channel: string }[]
  total_meetings_scheduled: number
  total_reminders_sent: number
}

interface MeetingDetailProps {
  meeting: { id: string; title: string; date: string; time: string; duration: string; participants: string[]; status: string }
  report: MeetingReport | null
  followUpResult: FollowUpResult | null
  isProcessing: boolean
  isSendingFollowUps: boolean
  onBack: () => void
  onScheduleFollowUps: () => void
  onUpdateActionItem: (index: number, field: string, value: string) => void
}

function getPriorityBadge(priority: string) {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return <Badge className="text-[10px] bg-destructive/20 text-destructive border-0 hover:bg-destructive/20">High</Badge>
  if (p === 'medium') return <Badge className="text-[10px] bg-[hsl(14,51%,60%)]/20 text-[hsl(14,51%,60%)] border-0 hover:bg-[hsl(14,51%,60%)]/20">Medium</Badge>
  return <Badge className="text-[10px] bg-[hsl(92,28%,60%)]/20 text-[hsl(92,28%,60%)] border-0 hover:bg-[hsl(92,28%,60%)]/20">Low</Badge>
}

function getSeverityBadge(severity: string) {
  const s = (severity ?? '').toLowerCase()
  if (s === 'high' || s === 'critical') return <Badge className="text-[10px] bg-destructive/20 text-destructive border-0 hover:bg-destructive/20">{severity}</Badge>
  if (s === 'medium') return <Badge className="text-[10px] bg-[hsl(14,51%,60%)]/20 text-[hsl(14,51%,60%)] border-0 hover:bg-[hsl(14,51%,60%)]/20">{severity}</Badge>
  return <Badge className="text-[10px] bg-[hsl(92,28%,60%)]/20 text-[hsl(92,28%,60%)] border-0 hover:bg-[hsl(92,28%,60%)]/20">{severity}</Badge>
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-xs mt-2 mb-0.5">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-sm mt-2 mb-0.5">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-base mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-3 list-disc text-xs text-muted-foreground">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-xs text-muted-foreground">{line}</p>
      })}
    </div>
  )
}

export default function MeetingDetail({ meeting, report, followUpResult, isProcessing, isSendingFollowUps, onBack, onScheduleFollowUps, onUpdateActionItem }: MeetingDetailProps) {
  const [confirmDialog, setConfirmDialog] = useState(false)
  const [editingCell, setEditingCell] = useState<{ row: number; field: string } | null>(null)
  const [editValue, setEditValue] = useState('')

  const decisions = Array.isArray(report?.summary?.decisions) ? report.summary.decisions : []
  const discussionPoints = Array.isArray(report?.summary?.discussion_points) ? report.summary.discussion_points : []
  const blockers = Array.isArray(report?.summary?.blockers) ? report.summary.blockers : []
  const keyOutcomes = Array.isArray(report?.summary?.key_outcomes) ? report.summary.key_outcomes : []
  const actionItems = Array.isArray(report?.action_items) ? report.action_items : []
  const participants = Array.isArray(report?.attendance?.participants) ? report.attendance.participants : []
  const scheduledMeetings = Array.isArray(followUpResult?.scheduled_meetings) ? followUpResult.scheduled_meetings : []
  const remindersSent = Array.isArray(followUpResult?.reminders_sent) ? followUpResult.reminders_sent : []
  const maxSpeaking = participants.length > 0 ? Math.max(...participants.map((p) => p?.speaking_time_percentage ?? 0), 1) : 1

  const handleStartEdit = (row: number, field: string, currentValue: string) => {
    setEditingCell({ row, field })
    setEditValue(currentValue)
  }

  const handleSaveEdit = () => {
    if (editingCell) {
      onUpdateActionItem(editingCell.row, editingCell.field, editValue)
      setEditingCell(null)
      setEditValue('')
    }
  }

  if (isProcessing) {
    return (
      <div className="flex-1 overflow-y-auto">
        <div className="px-6 py-4 border-b border-border flex items-center gap-2">
          <button onClick={onBack} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Dashboard</button>
          <FiChevronRight className="w-3 h-3 text-muted-foreground" />
          <span className="text-xs text-foreground font-medium">{meeting.title}</span>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            <div>
              <p className="text-sm font-medium text-foreground">Analyzing transcript...</p>
              <p className="text-xs text-muted-foreground">The AI is processing decisions, action items, and attendance data</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-3">
              <Skeleton className="h-32 w-full rounded-md" />
              <Skeleton className="h-48 w-full rounded-md" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-24 w-full rounded-md" />
              <Skeleton className="h-56 w-full rounded-md" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Dashboard</button>
          <FiChevronRight className="w-3 h-3 text-muted-foreground" />
          <span className="text-xs text-foreground font-medium">{meeting.title}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FiCalendar className="w-3 h-3" />{meeting.date}
          <FiClock className="w-3 h-3 ml-2" />{meeting.time}
          <FiUsers className="w-3 h-3 ml-2" />{meeting.participants.length}
        </div>
      </div>

      {!report ? (
        <div className="p-6">
          <Card className="bg-card border-border">
            <CardContent className="p-8 text-center">
              <HiOutlineDocumentText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-foreground font-medium mb-1">No report available</p>
              <p className="text-xs text-muted-foreground">Process this meeting to generate a report.</p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="p-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-4">
              {report?.summary?.overall_summary && (
                <Card className="bg-card border-border">
                  <CardHeader className="px-4 pt-3 pb-2">
                    <CardTitle className="text-xs font-medium flex items-center gap-1.5">
                      <HiOutlineDocumentText className="w-3.5 h-3.5 text-accent" />Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-3">
                    {renderMarkdown(report.summary.overall_summary)}
                  </CardContent>
                </Card>
              )}

              <Tabs defaultValue="decisions" className="w-full">
                <TabsList className="bg-secondary border border-border h-8">
                  <TabsTrigger value="decisions" className="text-xs h-6 px-2">Decisions ({decisions.length})</TabsTrigger>
                  <TabsTrigger value="blockers" className="text-xs h-6 px-2">Blockers ({blockers.length})</TabsTrigger>
                  <TabsTrigger value="discussion" className="text-xs h-6 px-2">Discussion ({discussionPoints.length})</TabsTrigger>
                  <TabsTrigger value="outcomes" className="text-xs h-6 px-2">Outcomes ({keyOutcomes.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="decisions" className="mt-2">
                  <Card className="bg-card border-border">
                    <CardContent className="p-3 space-y-2">
                      {decisions.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No decisions recorded.</p>
                      ) : decisions.map((d, i) => (
                        <div key={i} className="flex items-start gap-2 py-1.5 px-2 bg-secondary/30 rounded-md">
                          <FiCheckCircle className="w-3.5 h-3.5 text-[hsl(193,43%,65%)] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-foreground">{d?.decision ?? ''}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">By {d?.made_by ?? 'Unknown'}</p>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="blockers" className="mt-2">
                  <Card className="bg-card border-border">
                    <CardContent className="p-3 space-y-2">
                      {blockers.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No blockers identified.</p>
                      ) : blockers.map((b, i) => (
                        <div key={i} className="flex items-start gap-2 py-1.5 px-2 bg-secondary/30 rounded-md">
                          <FiAlertTriangle className="w-3.5 h-3.5 text-destructive mt-0.5 shrink-0" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-xs text-foreground">{b?.blocker ?? ''}</p>
                              {getSeverityBadge(b?.severity ?? 'low')}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-0.5">Raised by {b?.raised_by ?? 'Unknown'}</p>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="discussion" className="mt-2">
                  <Card className="bg-card border-border">
                    <CardContent className="p-3 space-y-2">
                      {discussionPoints.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No discussion points recorded.</p>
                      ) : discussionPoints.map((d, i) => (
                        <div key={i} className="py-1.5 px-2 bg-secondary/30 rounded-md">
                          <p className="text-xs text-foreground font-medium">{d?.topic ?? ''}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{d?.details ?? ''}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="outcomes" className="mt-2">
                  <Card className="bg-card border-border">
                    <CardContent className="p-3 space-y-2">
                      {keyOutcomes.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No key outcomes.</p>
                      ) : keyOutcomes.map((o, i) => (
                        <div key={i} className="flex items-start gap-2 py-1.5 px-2 bg-secondary/30 rounded-md">
                          <HiOutlineLightBulb className="w-3.5 h-3.5 text-[hsl(14,51%,60%)] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-foreground">{o?.outcome ?? ''}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">Impact: {o?.impact ?? 'N/A'}</p>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              <Card className="bg-card border-border">
                <CardHeader className="px-4 pt-3 pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-xs font-medium flex items-center gap-1.5">
                    <BiTargetLock className="w-3.5 h-3.5 text-accent" />Action Items ({actionItems.length})
                  </CardTitle>
                  {meeting.status !== 'scheduled' && actionItems.length > 0 && (
                    <Button size="sm" className="h-7 text-xs bg-accent text-accent-foreground hover:bg-accent/80" onClick={() => setConfirmDialog(true)} disabled={isSendingFollowUps}>
                      {isSendingFollowUps ? (
                        <><span className="w-3 h-3 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin mr-1.5" />Sending...</>
                      ) : (
                        <><FiSend className="w-3 h-3 mr-1" />Schedule Follow-ups</>
                      )}
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="px-4 pb-3">
                  {actionItems.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No action items.</p>
                  ) : (
                    <div className="border border-border rounded-md overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                            <TableHead className="text-[10px] font-medium h-7 px-2">Task</TableHead>
                            <TableHead className="text-[10px] font-medium h-7 px-2">Assignee</TableHead>
                            <TableHead className="text-[10px] font-medium h-7 px-2">Deadline</TableHead>
                            <TableHead className="text-[10px] font-medium h-7 px-2">Priority</TableHead>
                            <TableHead className="text-[10px] font-medium h-7 px-2">Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {actionItems.map((item, idx) => (
                            <TableRow key={idx} className="hover:bg-secondary/20">
                              <TableCell className="text-xs px-2 py-1.5 max-w-[200px]">
                                {editingCell?.row === idx && editingCell?.field === 'task' ? (
                                  <div className="flex items-center gap-1">
                                    <Input className="h-6 text-xs bg-secondary border-border" value={editValue} onChange={(e) => setEditValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()} autoFocus />
                                    <button onClick={handleSaveEdit} className="text-[hsl(92,28%,60%)]"><FiCheckCircle className="w-3 h-3" /></button>
                                    <button onClick={() => setEditingCell(null)} className="text-muted-foreground"><FiX className="w-3 h-3" /></button>
                                  </div>
                                ) : (
                                  <span className="cursor-pointer hover:text-accent flex items-center gap-1" onClick={() => handleStartEdit(idx, 'task', item?.task ?? '')}>
                                    {item?.task ?? ''}<FiEdit2 className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 text-muted-foreground" />
                                  </span>
                                )}
                              </TableCell>
                              <TableCell className="text-xs px-2 py-1.5">
                                {editingCell?.row === idx && editingCell?.field === 'assignee' ? (
                                  <div className="flex items-center gap-1">
                                    <Input className="h-6 text-xs bg-secondary border-border w-24" value={editValue} onChange={(e) => setEditValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()} autoFocus />
                                    <button onClick={handleSaveEdit} className="text-[hsl(92,28%,60%)]"><FiCheckCircle className="w-3 h-3" /></button>
                                  </div>
                                ) : (
                                  <span className="cursor-pointer hover:text-accent" onClick={() => handleStartEdit(idx, 'assignee', item?.assignee ?? '')}>{item?.assignee ?? ''}</span>
                                )}
                              </TableCell>
                              <TableCell className="text-xs px-2 py-1.5">
                                {editingCell?.row === idx && editingCell?.field === 'deadline' ? (
                                  <div className="flex items-center gap-1">
                                    <Input className="h-6 text-xs bg-secondary border-border w-28" value={editValue} onChange={(e) => setEditValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()} autoFocus />
                                    <button onClick={handleSaveEdit} className="text-[hsl(92,28%,60%)]"><FiCheckCircle className="w-3 h-3" /></button>
                                  </div>
                                ) : (
                                  <span className="cursor-pointer hover:text-accent" onClick={() => handleStartEdit(idx, 'deadline', item?.deadline ?? '')}>{item?.deadline ?? ''}</span>
                                )}
                              </TableCell>
                              <TableCell className="px-2 py-1.5">{getPriorityBadge(item?.priority ?? 'low')}</TableCell>
                              <TableCell className="text-xs px-2 py-1.5">
                                <Badge variant="secondary" className="text-[10px]">{item?.status ?? 'pending'}</Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>

              {followUpResult && (
                <Card className="bg-card border-border border-[hsl(92,28%,60%)]/30">
                  <CardHeader className="px-4 pt-3 pb-2">
                    <CardTitle className="text-xs font-medium flex items-center gap-1.5 text-[hsl(92,28%,60%)]">
                      <FiCheckCircle className="w-3.5 h-3.5" />Follow-ups Scheduled
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-3 space-y-3">
                    {scheduledMeetings.length > 0 && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Meetings Scheduled ({followUpResult?.total_meetings_scheduled ?? 0})</p>
                        {scheduledMeetings.map((m, i) => (
                          <div key={i} className="flex items-center gap-2 py-1 px-2 bg-secondary/30 rounded-md mb-1">
                            <FiCalendar className="w-3 h-3 text-accent" />
                            <span className="text-xs text-foreground">{m?.title ?? ''}</span>
                            <span className="text-[10px] text-muted-foreground ml-auto">{m?.date ?? ''} {m?.time ?? ''}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {remindersSent.length > 0 && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Reminders Sent ({followUpResult?.total_reminders_sent ?? 0})</p>
                        {remindersSent.map((r, i) => (
                          <div key={i} className="flex items-center gap-2 py-1 px-2 bg-secondary/30 rounded-md mb-1">
                            <FiSend className="w-3 h-3 text-[hsl(92,28%,60%)]" />
                            <span className="text-xs text-foreground">{r?.assignee ?? ''}: {r?.task ?? ''}</span>
                            <Badge variant="secondary" className="text-[10px] ml-auto">{r?.channel ?? ''}</Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-4">
              <Card className="bg-card border-border">
                <CardHeader className="px-4 pt-3 pb-2">
                  <CardTitle className="text-xs font-medium flex items-center gap-1.5">
                    <FiUsers className="w-3.5 h-3.5 text-accent" />Attendance
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-secondary/50 rounded-md p-2 text-center">
                      <p className="text-lg font-semibold text-foreground">{report?.attendance?.total_participants ?? 0}</p>
                      <p className="text-[10px] text-muted-foreground">Participants</p>
                    </div>
                    <div className="bg-secondary/50 rounded-md p-2 text-center">
                      <p className="text-lg font-semibold text-foreground">{report?.attendance?.meeting_duration_minutes ?? 0}<span className="text-xs font-normal">m</span></p>
                      <p className="text-[10px] text-muted-foreground">Duration</p>
                    </div>
                  </div>
                  <div className="bg-secondary/50 rounded-md p-2 text-center mb-3">
                    <p className="text-lg font-semibold text-foreground">{((report?.attendance?.average_engagement ?? 0) * 10).toFixed(0)}%</p>
                    <p className="text-[10px] text-muted-foreground">Avg Engagement</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="px-4 pt-3 pb-2">
                  <CardTitle className="text-xs font-medium">Speaking Time</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-3 space-y-2">
                  {participants.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No attendance data.</p>
                  ) : participants.map((p, i) => {
                    const pct = p?.speaking_time_percentage ?? 0
                    const barColors = ['bg-[hsl(213,32%,60%)]', 'bg-[hsl(193,43%,65%)]', 'bg-[hsl(92,28%,60%)]', 'bg-[hsl(311,20%,60%)]', 'bg-[hsl(14,51%,60%)]']
                    return (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-[11px] text-foreground">{p?.name ?? 'Unknown'}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">{p?.speaking_time_minutes ?? 0}m ({pct}%)</span>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full ${barColors[i % barColors.length]}`} style={{ width: `${maxSpeaking > 0 ? (pct / maxSpeaking) * 100 : 0}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="px-4 pt-3 pb-2">
                  <CardTitle className="text-xs font-medium">Participant Details</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-3 space-y-1.5">
                  {participants.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 py-1 px-2 bg-secondary/30 rounded-md">
                      <div className="w-5 h-5 rounded-full bg-accent/30 flex items-center justify-center text-[9px] font-medium text-accent-foreground">{(p?.name ?? 'U')[0]}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-foreground truncate">{p?.name ?? 'Unknown'}</p>
                        <p className="text-[9px] text-muted-foreground">{p?.join_time ?? ''} - {p?.leave_time ?? ''}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-muted-foreground">Engagement</p>
                        <p className="text-[10px] font-mono text-foreground">{((p?.engagement_score ?? 0) * 10).toFixed(0)}%</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      <Dialog open={confirmDialog} onOpenChange={setConfirmDialog}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-medium">Schedule Follow-ups & Send Reminders</DialogTitle>
          </DialogHeader>
          <div className="py-3">
            <p className="text-xs text-muted-foreground mb-3">This will:</p>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              <li className="flex items-center gap-2"><FiCalendar className="w-3 h-3 text-accent" />Schedule follow-up meetings in Google Calendar</li>
              <li className="flex items-center gap-2"><FiSend className="w-3 h-3 text-accent" />Send reminders to all assignees via Slack/Teams</li>
              <li className="flex items-center gap-2"><FiCheckCircle className="w-3 h-3 text-accent" />Track action item completion</li>
            </ul>
            <p className="text-xs text-muted-foreground mt-3">{actionItems.length} action item{actionItems.length !== 1 ? 's' : ''} will be included.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setConfirmDialog(false)}>Cancel</Button>
            <Button size="sm" className="h-7 text-xs bg-accent text-accent-foreground hover:bg-accent/80" onClick={() => { setConfirmDialog(false); onScheduleFollowUps(); }}>
              <FiSend className="w-3 h-3 mr-1" />Confirm & Send
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
