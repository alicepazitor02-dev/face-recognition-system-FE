"use client"

import { useState, useEffect } from "react"
import { ShieldAlert, Phone, User, Clock, MapPin, AlertTriangle, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SecurityAlertProps {
  timestamp: Date
  location: string
  onCancel: () => void
}

export function SecurityAlert({ timestamp, location, onCancel }: SecurityAlertProps) {
  const [elapsed, setElapsed] = useState(0)
  const [alertSent, setAlertSent] = useState(false)

  useEffect(() => {
    // Simulate sending alert after 1 second
    const alertTimer = setTimeout(() => {
      setAlertSent(true)
    }, 1000)

    // Update elapsed time every second
    const interval = setInterval(() => {
      setElapsed(prev => prev + 1)
    }, 1000)

    return () => {
      clearTimeout(alertTimer)
      clearInterval(interval)
    }
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="flex h-full flex-col items-center justify-center overflow-y-auto p-6 text-center">
      {/* Pulsing alert icon */}
      <div className="relative mb-6 flex-shrink-0">
        <div className="absolute -inset-4 animate-ping rounded-full bg-destructive/20" />
        <div className="absolute -inset-2 animate-pulse rounded-full bg-destructive/10" style={{ animationDelay: "0.5s" }} />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-destructive/20 ring-4 ring-destructive">
          <ShieldAlert className="h-10 w-10 text-destructive" />
        </div>
      </div>

      {/* Alert status */}
      <div className="mb-4 flex-shrink-0">
        <h2 className="mb-1 text-xl font-bold text-destructive">Face Not Recognized</h2>
        <p className="text-sm text-muted-foreground">Security has been notified</p>
      </div>

      {/* Alert details card */}
      <div className="mb-4 w-full max-w-sm flex-shrink-0 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-xs">Time Elapsed</span>
            </div>
            <span className="font-mono text-sm font-semibold text-foreground">{formatTime(elapsed)}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="text-xs">Location</span>
            </div>
            <span className="text-xs font-medium text-foreground">{location}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs">Alert Status</span>
            </div>
            <div className="flex items-center gap-2">
              {alertSent ? (
                <>
                  <div className="h-2 w-2 rounded-full bg-chart-4 animate-pulse" />
                  <span className="text-xs font-medium text-chart-4">Sent to Security</span>
                </>
              ) : (
                <>
                  <div className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse" />
                  <span className="text-xs font-medium text-muted-foreground">Sending...</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Security contact info */}
      <div className="mb-4 w-full max-w-sm flex-shrink-0 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
            <User className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-medium text-foreground">Security Office</p>
            <p className="text-xs text-muted-foreground">Responding to your location</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20">
            <Phone className="h-4 w-4 text-primary" />
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="mb-4 w-full max-w-sm flex-shrink-0 rounded-lg bg-secondary/50 p-3">
        <p className="text-xs text-muted-foreground">
          Please wait here. A security officer will arrive shortly to assist you.
        </p>
      </div>

      {/* Actions */}
      <div className="flex-shrink-0">
        <Button
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="gap-2"
        >
          <X className="h-4 w-4" />
          Try Again
        </Button>
      </div>

      {/* Timestamp footer */}
      <p className="mt-3 flex-shrink-0 text-xs text-muted-foreground">
        Incident logged at {timestamp.toLocaleTimeString()}
      </p>
    </div>
  )
}
