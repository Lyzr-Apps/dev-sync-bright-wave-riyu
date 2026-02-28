'use client'

import { FiSettings, FiCheckCircle, FiClock, FiMessageSquare } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useState } from 'react'

export default function Settings() {
  const [followUpTiming, setFollowUpTiming] = useState('24')
  const [reminderTemplate, setReminderTemplate] = useState(
    'Hi {assignee}, this is a reminder about your action item: "{task}". The deadline is {deadline}. Please update the team on your progress.'
  )
  const [defaultChannel, setDefaultChannel] = useState('general')
  const [savedMsg, setSavedMsg] = useState('')

  const handleSave = () => {
    setSavedMsg('Settings saved successfully')
    setTimeout(() => setSavedMsg(''), 3000)
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-6 py-4 border-b border-border">
        <h1 className="text-lg font-semibold text-foreground">Settings</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Configure integrations and preferences</p>
      </div>

      <div className="p-6 space-y-5 max-w-2xl">
        <Card className="bg-card border-border">
          <CardHeader className="pb-3 px-4 pt-4">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FiCheckCircle className="w-4 h-4 text-[hsl(92,28%,60%)]" />
              Connected Integrations
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            <div className="flex items-center justify-between py-2 px-3 bg-secondary/50 rounded-md">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[hsl(92,28%,60%)]" />
                <span className="text-xs font-medium text-foreground">Google Calendar</span>
              </div>
              <Badge className="text-[10px] bg-[hsl(92,28%,60%)]/20 text-[hsl(92,28%,60%)] border-0 hover:bg-[hsl(92,28%,60%)]/20">Connected</Badge>
            </div>
            <div className="flex items-center justify-between py-2 px-3 bg-secondary/50 rounded-md">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[hsl(92,28%,60%)]" />
                <span className="text-xs font-medium text-foreground">Microsoft Teams</span>
              </div>
              <Badge className="text-[10px] bg-[hsl(92,28%,60%)]/20 text-[hsl(92,28%,60%)] border-0 hover:bg-[hsl(92,28%,60%)]/20">Connected</Badge>
            </div>
            <div className="flex items-center justify-between py-2 px-3 bg-secondary/50 rounded-md">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[hsl(92,28%,60%)]" />
                <span className="text-xs font-medium text-foreground">Slack</span>
              </div>
              <Badge className="text-[10px] bg-[hsl(92,28%,60%)]/20 text-[hsl(92,28%,60%)] border-0 hover:bg-[hsl(92,28%,60%)]/20">Connected</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-3 px-4 pt-4">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FiClock className="w-4 h-4 text-accent" />
              Follow-up Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Default Follow-up Timing</Label>
              <Select value={followUpTiming} onValueChange={setFollowUpTiming}>
                <SelectTrigger className="h-8 text-xs bg-secondary border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="12">12 hours before deadline</SelectItem>
                  <SelectItem value="24">24 hours before deadline</SelectItem>
                  <SelectItem value="48">48 hours before deadline</SelectItem>
                  <SelectItem value="72">72 hours before deadline</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Default Channel</Label>
              <Select value={defaultChannel} onValueChange={setDefaultChannel}>
                <SelectTrigger className="h-8 text-xs bg-secondary border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">#general</SelectItem>
                  <SelectItem value="engineering">#engineering</SelectItem>
                  <SelectItem value="product">#product</SelectItem>
                  <SelectItem value="design">#design</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-3 px-4 pt-4">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FiMessageSquare className="w-4 h-4 text-accent" />
              Reminder Template
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Message Template</Label>
              <Textarea className="text-xs bg-secondary border-border min-h-[80px]" value={reminderTemplate} onChange={(e) => setReminderTemplate(e.target.value)} />
              <p className="text-[10px] text-muted-foreground">Available variables: {'{assignee}'}, {'{task}'}, {'{deadline}'}, {'{priority}'}</p>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-3">
          <Button size="sm" className="h-8 text-xs bg-accent text-accent-foreground hover:bg-accent/80" onClick={handleSave}>
            Save Settings
          </Button>
          {savedMsg && (
            <span className="text-xs text-[hsl(92,28%,60%)] flex items-center gap-1">
              <FiCheckCircle className="w-3 h-3" />{savedMsg}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
