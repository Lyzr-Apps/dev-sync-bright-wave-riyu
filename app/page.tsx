'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { FiCalendar, FiClock } from 'react-icons/fi'

import Sidebar, { ViewType } from './sections/Sidebar'
import Dashboard, { Meeting } from './sections/Dashboard'
import MeetingDetail, { MeetingReport, FollowUpResult } from './sections/MeetingDetail'
import MeetingHistory from './sections/MeetingHistory'
import Settings from './sections/Settings'

const MANAGER_AGENT_ID = '69a27a0800b22915dd81e141'
const FOLLOWUP_AGENT_ID = '69a27a1b8e6d0e51fd5cd367'

// --- Sample Transcripts ---
const TRANSCRIPT_1 = `John: Good morning everyone, let's start the standup. Sarah, what did you work on yesterday?
Sarah: I finished the authentication module and started on the API integration. I'm blocked on getting the staging environment credentials.
John: I'll get those to you by end of day. Mike, your update?
Mike: I completed the database migration scripts. Today I'm working on the reporting dashboard. Should be done by Friday.
John: Great. Let's set up a follow-up meeting on Thursday to review progress. Sarah, can you have the API integration done by Wednesday?
Sarah: Yes, as long as I get those credentials today.
John: Agreed. Let's also move the sprint review to next Monday. Meeting adjourned.`

const TRANSCRIPT_2 = `Lisa: Welcome to the product review. We need to decide on the Q2 feature priorities.
Tom: I think we should focus on the mobile app redesign. Customer feedback has been clear on that.
Lisa: Agreed. What about the analytics dashboard? Rachel?
Rachel: The analytics dashboard is 70% complete. I need another developer to help with the data visualization components. Also, the third-party API rate limiting is a blocker.
Tom: I can reassign Dave from the backend team for two weeks.
Lisa: Good. Let's finalize the roadmap by Friday. Rachel, send the updated timeline to the stakeholders.
Rachel: Will do. I'll have it ready by tomorrow EOD.
Lisa: Decision made - mobile app redesign is priority one, analytics dashboard is priority two. Tom, schedule a design review for next Tuesday.`

const TRANSCRIPT_3 = `Alex: Let's review the sprint retrospective. What went well?
Emma: The deployment pipeline improvements reduced our release time by 40%.
Carlos: Code review turnaround improved significantly after we set the 24-hour SLA.
Alex: Great wins. What didn't go well?
Emma: We had two production incidents related to the payment service. We need better monitoring.
Carlos: The documentation is falling behind. New team members are struggling to onboard.
Alex: Action items then - Emma, set up enhanced monitoring for the payment service by next Wednesday. Carlos, start a documentation sprint, deadline end of month.
Emma: I'll also need access to the APM dashboard. That's been pending for weeks.
Alex: I'll escalate that today. Let's also schedule a knowledge sharing session for Friday.`

const TRANSCRIPT_4 = `Diana: Quick sync on the security audit findings. We have three critical items.
Frank: The SQL injection vulnerability in the search endpoint needs immediate attention.
Diana: Agreed, that's severity critical. Frank, can you patch that by tomorrow?
Frank: Yes, I'll have a fix ready by end of day today.
Diana: Good. The second item is the outdated TLS configuration. Grace, timeline on that?
Grace: I can update the TLS config by Thursday. I need to coordinate with DevOps for the certificate rotation.
Diana: Third item is the access control gaps in the admin panel. Frank?
Frank: That's more complex. I'd estimate next Monday for a complete fix. We need to redesign the role-based access.
Diana: Alright. All items are assigned. Let's reconvene Friday for a status check.`

// --- Sample Report Data ---
const SAMPLE_REPORT: MeetingReport = {
  summary: {
    overall_summary: 'The team discussed sprint progress, identified blockers related to staging credentials, and made key decisions about the sprint review timeline. Action items were assigned with clear deadlines.',
    decisions: [
      { decision: 'Move sprint review to next Monday', made_by: 'John' },
      { decision: 'API integration deadline set to Wednesday', made_by: 'John' },
      { decision: 'Follow-up meeting scheduled for Thursday', made_by: 'John' },
    ],
    discussion_points: [
      { topic: 'Authentication Module', details: 'Sarah completed the authentication module successfully. Moving on to API integration.' },
      { topic: 'Database Migration', details: 'Mike finished database migration scripts. Reporting dashboard in progress, ETA Friday.' },
      { topic: 'Sprint Timeline', details: 'Sprint review moved to accommodate team availability and progress tracking.' },
    ],
    blockers: [
      { blocker: 'Staging environment credentials not available', raised_by: 'Sarah', severity: 'High' },
    ],
    key_outcomes: [
      { outcome: 'Clear sprint timeline established', impact: 'Team alignment on deliverables and deadlines' },
      { outcome: 'Blocker identified and resolution committed', impact: 'Unblocks API integration work' },
    ],
  },
  action_items: [
    { task: 'Provide staging credentials to Sarah', assignee: 'John', deadline: 'Today EOD', priority: 'High', status: 'Pending', context: 'Required for API integration' },
    { task: 'Complete API integration', assignee: 'Sarah', deadline: 'Wednesday', priority: 'High', status: 'Pending', context: 'Depends on staging credentials' },
    { task: 'Finish reporting dashboard', assignee: 'Mike', deadline: 'Friday', priority: 'Medium', status: 'In Progress', context: 'Database migration complete' },
    { task: 'Schedule follow-up meeting', assignee: 'John', deadline: 'Thursday', priority: 'Medium', status: 'Pending', context: 'Progress review' },
  ],
  total_items: 4,
  attendance: {
    participants: [
      { name: 'John', speaking_time_minutes: 8, speaking_time_percentage: 40, engagement_score: 9.2, attended: true, join_time: '09:00', leave_time: '09:25' },
      { name: 'Sarah', speaking_time_minutes: 6, speaking_time_percentage: 30, engagement_score: 8.8, attended: true, join_time: '09:00', leave_time: '09:25' },
      { name: 'Mike', speaking_time_minutes: 4, speaking_time_percentage: 20, engagement_score: 7.5, attended: true, join_time: '09:01', leave_time: '09:25' },
    ],
    total_participants: 3,
    meeting_duration_minutes: 25,
    average_engagement: 8.5,
  },
}

const SAMPLE_FOLLOWUP: FollowUpResult = {
  scheduled_meetings: [
    { title: 'Sprint Progress Review', date: 'Thursday', time: '10:00 AM', participants: ['John', 'Sarah', 'Mike'], calendar_event_id: 'evt_001' },
    { title: 'Sprint Review', date: 'Next Monday', time: '2:00 PM', participants: ['John', 'Sarah', 'Mike'], calendar_event_id: 'evt_002' },
  ],
  reminders_sent: [
    { assignee: 'John', task: 'Provide staging credentials to Sarah', deadline: 'Today EOD', message_sent: true, channel: '#engineering' },
    { assignee: 'Sarah', task: 'Complete API integration', deadline: 'Wednesday', message_sent: true, channel: '#engineering' },
    { assignee: 'Mike', task: 'Finish reporting dashboard', deadline: 'Friday', message_sent: true, channel: '#engineering' },
  ],
  total_meetings_scheduled: 2,
  total_reminders_sent: 3,
}

// --- Initial Mock Meetings ---
function createInitialMeetings(): Meeting[] {
  return [
    { id: 'm1', title: 'Daily Standup - Engineering', date: '2025-01-28', time: '09:00 AM', duration: '25 min', participants: ['John', 'Sarah', 'Mike'], status: 'unprocessed', transcript: TRANSCRIPT_1 },
    { id: 'm2', title: 'Q2 Product Review', date: '2025-01-27', time: '02:00 PM', duration: '45 min', participants: ['Lisa', 'Tom', 'Rachel'], status: 'unprocessed', transcript: TRANSCRIPT_2 },
    { id: 'm3', title: 'Sprint Retrospective', date: '2025-01-26', time: '11:00 AM', duration: '30 min', participants: ['Alex', 'Emma', 'Carlos'], status: 'unprocessed', transcript: TRANSCRIPT_3 },
    { id: 'm4', title: 'Security Audit Review', date: '2025-01-25', time: '03:00 PM', duration: '20 min', participants: ['Diana', 'Frank', 'Grace'], status: 'unprocessed', transcript: TRANSCRIPT_4 },
    { id: 'm5', title: 'Frontend Architecture Sync', date: '2025-01-24', time: '10:30 AM', duration: '35 min', participants: ['Sarah', 'Tom', 'Emma'], status: 'unprocessed', transcript: TRANSCRIPT_1 },
    { id: 'm6', title: 'Backend Services Planning', date: '2025-01-23', time: '01:00 PM', duration: '40 min', participants: ['Mike', 'Carlos', 'Frank'], status: 'unprocessed', transcript: TRANSCRIPT_2 },
    { id: 'm7', title: 'Design System Review', date: '2025-01-22', time: '09:30 AM', duration: '50 min', participants: ['Lisa', 'Rachel', 'Grace', 'Alex'], status: 'unprocessed', transcript: TRANSCRIPT_3 },
  ]
}

// --- Response Parsers ---
function parseManagerResponse(result: AIAgentResponse): MeetingReport | null {
  if (!result?.success) return null
  let data = result?.response?.result
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return null }
  }
  if (!data) return null
  return {
    summary: {
      overall_summary: data?.summary?.overall_summary ?? '',
      decisions: Array.isArray(data?.summary?.decisions) ? data.summary.decisions : [],
      discussion_points: Array.isArray(data?.summary?.discussion_points) ? data.summary.discussion_points : [],
      blockers: Array.isArray(data?.summary?.blockers) ? data.summary.blockers : [],
      key_outcomes: Array.isArray(data?.summary?.key_outcomes) ? data.summary.key_outcomes : [],
    },
    action_items: Array.isArray(data?.action_items?.action_items) ? data.action_items.action_items : [],
    total_items: data?.action_items?.total_items ?? 0,
    attendance: {
      participants: Array.isArray(data?.attendance?.participants) ? data.attendance.participants : [],
      total_participants: data?.attendance?.total_participants ?? 0,
      meeting_duration_minutes: data?.attendance?.meeting_duration_minutes ?? 0,
      average_engagement: data?.attendance?.average_engagement ?? 0,
    },
  }
}

function parseFollowUpResponse(result: AIAgentResponse): FollowUpResult | null {
  if (!result?.success) return null
  let data = result?.response?.result
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return null }
  }
  if (!data) return null
  return {
    scheduled_meetings: Array.isArray(data?.scheduled_meetings) ? data.scheduled_meetings : [],
    reminders_sent: Array.isArray(data?.reminders_sent) ? data.reminders_sent : [],
    total_meetings_scheduled: data?.total_meetings_scheduled ?? 0,
    total_reminders_sent: data?.total_reminders_sent ?? 0,
  }
}

// --- Error Boundary ---
class PageErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Main Page ---
export default function Page() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard')
  const [meetings, setMeetings] = useState<Meeting[]>(createInitialMeetings)
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null)
  const [processingMeetingId, setProcessingMeetingId] = useState<string | null>(null)
  const [meetingReport, setMeetingReport] = useState<MeetingReport | null>(null)
  const [followUpResult, setFollowUpResult] = useState<FollowUpResult | null>(null)
  const [isSendingFollowUps, setIsSendingFollowUps] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [useSampleData, setUseSampleData] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const pendingActionItems = meetings.reduce((acc, m) => {
    const items = Array.isArray(m.report?.action_items) ? m.report.action_items : []
    return acc + items.filter((i: any) => (i?.status ?? '').toLowerCase() !== 'done').length
  }, 0)
  const meetingsThisWeek = meetings.length

  const handleToggleSample = useCallback((checked: boolean) => {
    setUseSampleData(checked)
    if (checked) {
      setMeetings((prev) => prev.map((m) => {
        if (m.id === 'm1') return { ...m, status: 'scheduled' as const, report: SAMPLE_REPORT }
        if (m.id === 'm2') return { ...m, status: 'processed' as const, report: SAMPLE_REPORT }
        if (m.id === 'm3') return { ...m, status: 'processed' as const, report: SAMPLE_REPORT }
        return m
      }))
    } else {
      setMeetings(createInitialMeetings())
      setSelectedMeeting(null)
      setMeetingReport(null)
      setFollowUpResult(null)
      setCurrentView('dashboard')
    }
  }, [])

  const handleProcessMeeting = useCallback(async (meeting: Meeting) => {
    setProcessingMeetingId(meeting.id)
    setSelectedMeeting(meeting)
    setMeetingReport(null)
    setFollowUpResult(null)
    setErrorMsg(null)
    setCurrentView('detail')

    if (useSampleData) {
      await new Promise((r) => setTimeout(r, 1500))
      setMeetingReport(SAMPLE_REPORT)
      setMeetings((prev) => prev.map((m) => m.id === meeting.id ? { ...m, status: 'processed' as const, report: SAMPLE_REPORT } : m))
      setProcessingMeetingId(null)
      return
    }

    setActiveAgentId(MANAGER_AGENT_ID)
    try {
      const result = await callAIAgent(meeting.transcript ?? 'No transcript available', MANAGER_AGENT_ID)
      const report = parseManagerResponse(result)
      if (report) {
        setMeetingReport(report)
        setMeetings((prev) => prev.map((m) => m.id === meeting.id ? { ...m, status: 'processed' as const, report } : m))
      } else {
        setErrorMsg('Failed to parse meeting report. The agent may have returned an unexpected format.')
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to process meeting')
    } finally {
      setProcessingMeetingId(null)
      setActiveAgentId(null)
    }
  }, [useSampleData])

  const handleSelectMeeting = useCallback((meeting: Meeting) => {
    setSelectedMeeting(meeting)
    setMeetingReport(meeting.report ?? null)
    setFollowUpResult(null)
    setErrorMsg(null)
    setCurrentView('detail')
  }, [])

  const handleScheduleFollowUps = useCallback(async () => {
    if (!selectedMeeting || !meetingReport) return
    setIsSendingFollowUps(true)
    setErrorMsg(null)

    if (useSampleData) {
      await new Promise((r) => setTimeout(r, 1500))
      setFollowUpResult(SAMPLE_FOLLOWUP)
      setMeetings((prev) => prev.map((m) => m.id === selectedMeeting.id ? { ...m, status: 'scheduled' as const } : m))
      setIsSendingFollowUps(false)
      return
    }

    setActiveAgentId(FOLLOWUP_AGENT_ID)
    try {
      const items = Array.isArray(meetingReport?.action_items) ? meetingReport.action_items : []
      const message = `Schedule follow-up meetings and send reminders for the following action items from "${selectedMeeting.title}":\n${items.map((i) => `- ${i?.task ?? ''} (Assignee: ${i?.assignee ?? ''}, Deadline: ${i?.deadline ?? ''}, Priority: ${i?.priority ?? ''})`).join('\n')}`
      const result = await callAIAgent(message, FOLLOWUP_AGENT_ID)
      const followUp = parseFollowUpResponse(result)
      if (followUp) {
        setFollowUpResult(followUp)
        setMeetings((prev) => prev.map((m) => m.id === selectedMeeting.id ? { ...m, status: 'scheduled' as const } : m))
      } else {
        setErrorMsg('Failed to parse follow-up response.')
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to schedule follow-ups')
    } finally {
      setIsSendingFollowUps(false)
      setActiveAgentId(null)
    }
  }, [selectedMeeting, meetingReport, useSampleData])

  const handleUpdateActionItem = useCallback((index: number, field: string, value: string) => {
    setMeetingReport((prev) => {
      if (!prev) return prev
      const items = Array.isArray(prev.action_items) ? [...prev.action_items] : []
      if (index >= 0 && index < items.length) {
        items[index] = { ...items[index], [field]: value }
      }
      return { ...prev, action_items: items }
    })
  }, [])

  const handleNavigate = useCallback((view: ViewType) => {
    setCurrentView(view)
    if (view !== 'detail') {
      setSelectedMeeting(null)
      setMeetingReport(null)
      setFollowUpResult(null)
      setErrorMsg(null)
    }
  }, [])

  return (
    <PageErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        <Sidebar currentView={currentView} onNavigate={handleNavigate} pendingActionItems={pendingActionItems} meetingsThisWeek={meetingsThisWeek} />

        <div className="flex-1 flex flex-col min-h-screen">
          <div className="px-6 py-2 border-b border-border flex items-center justify-between bg-card">
            <div className="flex items-center gap-2">
              {activeAgentId && (
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                  <span className="text-[10px] text-muted-foreground">
                    {activeAgentId === MANAGER_AGENT_ID ? 'Meeting Intelligence' : 'Follow-Up Agent'} active
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Switch id="sample-toggle" checked={useSampleData} onCheckedChange={handleToggleSample} className="scale-75" />
                <Label htmlFor="sample-toggle" className="text-[10px] text-muted-foreground cursor-pointer">Sample Data</Label>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="px-6 py-2 bg-destructive/10 border-b border-destructive/20">
              <p className="text-xs text-destructive flex items-center gap-2">
                <span className="font-medium">Error:</span> {errorMsg}
                <button onClick={() => setErrorMsg(null)} className="ml-auto text-destructive/60 hover:text-destructive text-xs underline">Dismiss</button>
              </p>
            </div>
          )}

          {currentView === 'dashboard' && (
            <Dashboard meetings={meetings} processingMeetingId={processingMeetingId} onProcessMeeting={handleProcessMeeting} onSelectMeeting={handleSelectMeeting} activeAgentId={activeAgentId} />
          )}

          {currentView === 'detail' && selectedMeeting && (
            <MeetingDetail meeting={selectedMeeting} report={meetingReport} followUpResult={followUpResult} isProcessing={processingMeetingId === selectedMeeting.id} isSendingFollowUps={isSendingFollowUps} onBack={() => handleNavigate('dashboard')} onScheduleFollowUps={handleScheduleFollowUps} onUpdateActionItem={handleUpdateActionItem} />
          )}

          {currentView === 'history' && (
            <MeetingHistory meetings={meetings} onSelectMeeting={handleSelectMeeting} />
          )}

          {currentView === 'settings' && <Settings />}

          <div className="mt-auto px-6 py-2.5 border-t border-border bg-card">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground">Powered by IntelliMeet AI</span>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${activeAgentId === MANAGER_AGENT_ID ? 'bg-accent animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-[10px] text-muted-foreground">Meeting Intelligence</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${activeAgentId === FOLLOWUP_AGENT_ID ? 'bg-accent animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-[10px] text-muted-foreground">Follow-Up Agent</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageErrorBoundary>
  )
}
