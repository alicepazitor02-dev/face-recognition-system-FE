"use client"

import { Check, AlertCircle, Clock, User } from "lucide-react"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ActivityItem {
  id: string
  type: "verified" | "unknown" | "denied"
  name: string
  timestamp: string
  location?: string
}

interface ActivityLogProps {
  activities: ActivityItem[]
}

export function ActivityLog({ activities }: ActivityLogProps) {
  const getIcon = (type: ActivityItem["type"]) => {
    switch (type) {
      case "verified":
        return <Check className="h-4 w-4 text-primary" />
      case "unknown":
        return <AlertCircle className="h-4 w-4 text-chart-4" />
      case "denied":
        return <AlertCircle className="h-4 w-4 text-destructive" />
    }
  }

  const getStatusColor = (type: ActivityItem["type"]) => {
    switch (type) {
      case "verified":
        return "bg-primary/20 border-primary/30"
      case "unknown":
        return "bg-chart-4/20 border-chart-4/30"
      case "denied":
        return "bg-destructive/20 border-destructive/30"
    }
  }

  return (
    <Card className="border-border bg-card">
      <div className="border-b border-border p-4">
        <h3 className="font-semibold text-card-foreground">Recent Activity</h3>
        <p className="text-sm text-muted-foreground">Last 24 hours</p>
      </div>
      <ScrollArea className="h-[300px]">
        <div className="space-y-1 p-2">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className={`flex items-center gap-3 rounded-lg border p-3 ${getStatusColor(activity.type)}`}
            >
              <div className="rounded-full bg-muted p-2">
                <User className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-card-foreground truncate">{activity.name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>{activity.timestamp}</span>
                  {activity.location && (
                    <>
                      <span>•</span>
                      <span>{activity.location}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex-shrink-0">
                {getIcon(activity.type)}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  )
}
