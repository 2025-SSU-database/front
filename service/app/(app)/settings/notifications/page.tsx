'use client'

import { Button } from "@/components/ui/button"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch"

const NotificationsPage = () => {
  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Notifications</h1>
        <p className="text-muted-foreground">Manage your notification preferences</p>
      </div>

      <div className="space-y-6">
        {/* Email Notifications */}
        <Card>
          <CardHeader>
            <CardTitle>Email Notifications</CardTitle>
            <CardDescription>Configure email notification settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between space-x-4">
              <div className="flex-1">
                <Label htmlFor="task-assignments" className="font-medium">Task Assignments</Label>
                <p className="text-sm text-muted-foreground">Get notified when you are assigned to a task</p>
              </div>
              <Switch id="task-assignments" defaultChecked />
            </div>
            <div className="flex items-center justify-between space-x-4">
              <div className="flex-1">
                <Label htmlFor="comments" className="font-medium">Comments</Label>
                <p className="text-sm text-muted-foreground">Get notified about new comments on your tasks</p>
              </div>
              <Switch id="comments" defaultChecked />
            </div>
            <div className="flex items-center justify-between space-x-4">
              <div className="flex-1">
                <Label htmlFor="status-changes" className="font-medium">Status Changes</Label>
                <p className="text-sm text-muted-foreground">Get notified when task status changes</p>
              </div>
              <Switch id="status-changes" />
            </div>
            <div className="flex items-center justify-between space-x-4">
              <div className="flex-1">
                <Label htmlFor="due-date" className="font-medium">Due Date Reminders</Label>
                <p className="text-sm text-muted-foreground">Get reminded about upcoming due dates</p>
              </div>
              <Switch id="due-date" defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Push Notifications */}
        <Card>
          <CardHeader>
            <CardTitle>Push Notifications</CardTitle>
            <CardDescription>Configure push notification settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between space-x-4">
              <div className="flex-1">
                <Label htmlFor="push-enabled" className="font-medium">Enable Push Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive notifications on your device</p>
              </div>
              <Switch id="push-enabled" defaultChecked />
            </div>
            <div className="flex items-center justify-between space-x-4">
              <div className="flex-1">
                <Label htmlFor="mentions" className="font-medium">Mentions</Label>
                <p className="text-sm text-muted-foreground">Get notified when someone mentions you</p>
              </div>
              <Switch id="mentions" defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Notification Frequency */}
        <Card>
          <CardHeader>
            <CardTitle>Notification Frequency</CardTitle>
            <CardDescription>Control how often you receive notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="email-digest">Email Digest</Label>
            <Select defaultValue="realtime">
              <SelectTrigger id="email-digest">
                <SelectValue placeholder="Select frequency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="realtime">Real-time</SelectItem>
                <SelectItem value="daily">Daily Summary</SelectItem>
                <SelectItem value="weekly">Weekly Summary</SelectItem>
                <SelectItem value="never">Never</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="outline">Cancel</Button>
          <Button>Save Changes</Button>
        </div>
      </div>
    </div>
  )
}

export default NotificationsPage

