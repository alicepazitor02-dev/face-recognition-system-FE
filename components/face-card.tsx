"use client"

import { Check, AlertCircle, User } from "lucide-react"
import { Card } from "@/components/ui/card"

interface FaceCardProps {
  name: string
  role?: string
  confidence: number
  status: "verified" | "unknown" | "processing"
  imageUrl?: string
  lastSeen?: string
}

export function FaceCard({ name, role, confidence, status, imageUrl, lastSeen }: FaceCardProps) {
  return (
    <Card className="flex items-center gap-4 border-border bg-card p-4 transition-all hover:bg-secondary">
      <div className="relative">
        <div className="h-14 w-14 overflow-hidden rounded-full bg-muted">
          {imageUrl ? (
            <img src={imageUrl} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <User className="h-7 w-7 text-muted-foreground" />
            </div>
          )}
        </div>
        <div className={`absolute -bottom-1 -right-1 rounded-full p-1 ${
          status === "verified" ? "bg-primary" : 
          status === "unknown" ? "bg-destructive" : 
          "bg-muted-foreground"
        }`}>
          {status === "verified" ? (
            <Check className="h-3 w-3 text-primary-foreground" />
          ) : status === "unknown" ? (
            <AlertCircle className="h-3 w-3 text-destructive-foreground" />
          ) : (
            <div className="h-3 w-3 animate-spin rounded-full border-2 border-background border-t-transparent" />
          )}
        </div>
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-card-foreground truncate">{name}</h3>
        {role && <p className="text-sm text-muted-foreground truncate">{role}</p>}
        {lastSeen && <p className="text-xs text-muted-foreground">{lastSeen}</p>}
      </div>
      
      <div className="text-right">
        <div className={`text-lg font-mono font-semibold ${
          confidence >= 0.9 ? "text-primary" : 
          confidence >= 0.7 ? "text-chart-4" : 
          "text-destructive"
        }`}>
          {(confidence * 100).toFixed(1)}%
        </div>
        <p className="text-xs text-muted-foreground">confidence</p>
      </div>
    </Card>
  )
}
