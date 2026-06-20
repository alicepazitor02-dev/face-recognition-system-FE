"use client"

import { Building2, ChevronRight, MapPin, Clock, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"


export interface BuildingLevel {
  id: string
  name: string
  floor: number
  description: string
  restricted?: boolean
}

export interface IdentifiedUser {
  id: number,
  name: string
  role?: string
  department?: string
  employeeId?: number
  photoUrl?: string
  accessLevels?: BuildingLevel[]
  distance: number
}

interface LevelSelectorProps {
  user: IdentifiedUser
  onSelectLevel: (level: BuildingLevel) => void
  onCancel: () => void
}

export function LevelSelector({ user, onSelectLevel, onCancel }: LevelSelectorProps) {
  const accessLevels = user.accessLevels ?? []
   
  return (
    <div className="flex flex-col h-full">
      {/* User identification header */}
      <div className="border-b border-border bg-primary/5 p-6">
        <div className="flex items-center gap-2 text-primary mb-4">
          <CheckCircle2 className="h-5 w-5" />
          <span className="text-sm font-medium">Identity Verified</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center ring-2 ring-primary ring-offset-2 ring-offset-background">
            {user.photoUrl ? (
              <img 
                src={user.photoUrl} 
                alt={user.name}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <span className="text-xl font-semibold text-primary">
                {user.name.split(" ").map(n => n[0]).join("")}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              Welcome, {user.name.split(" ")[0]}
            </h2>
            <p className="text-muted-foreground">{user.role}</p>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs text-muted-foreground">{user.department}</span>
              <span className="text-xs text-muted-foreground">ID: {user.employeeId?.toString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Level selection */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="flex items-center gap-2 mb-4">
          <Building2 className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-semibold text-foreground">Select Destination</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          Choose a floor you have access to
        </p>

        <div className="space-y-3">
          { (
            <p className="text-sm text-muted-foreground">
              Loading access levels
            </p>
          )}
          { accessLevels.map((level) => (
            <button
              key={level.id}
              onClick={() => onSelectLevel(level)}
              className="w-full group flex items-center justify-between rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-primary hover:bg-primary/5 active:scale-[0.98] active:bg-primary/10 touch-manipulation"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-secondary text-foreground font-bold text-xl">
                  {level.floor}
                </div>
                <div>
                  <h4 className="text-base font-semibold text-card-foreground group-hover:text-primary transition-colors">
                    {level.name}
                  </h4>
                  <p className="text-sm text-muted-foreground">{level.description}</p>
                </div>
              </div>
              <ChevronRight className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Session expires in 30s</span>
          </div>
          <Button 
            variant="outline" 
            onClick={onCancel}
            className="h-11 px-6 active:scale-95 transition-transform touch-manipulation"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  )
}

interface LevelConfirmationProps {
  user: IdentifiedUser
  selectedLevel: BuildingLevel
  onConfirm: () => void
  onBack: () => void
  onCancel: () => void
}

export function LevelConfirmation({ user, selectedLevel, onConfirm, onBack }: LevelConfirmationProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <div className="mb-6 rounded-full bg-primary/20 p-6">
        <MapPin className="h-12 w-12 text-primary" />
      </div>
      
      <h2 className="text-2xl font-bold text-foreground mb-2">
        Access Granted
      </h2>
      <p className="text-lg text-muted-foreground mb-6">
        {user.name.split(" ")[0]}, you may proceed to
      </p>
      
      <div className="rounded-xl border border-primary bg-primary/10 p-6 mb-8">
        <div className="text-5xl font-bold text-primary mb-2">
          Floor {selectedLevel.floor}
        </div>
        <div className="text-xl font-semibold text-foreground">
          {selectedLevel.name}
        </div>
        <div className="text-sm text-muted-foreground mt-1">
          {selectedLevel.description}
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}>
          Change Floor
        </Button>
        <Button onClick={onConfirm} className="bg-primary hover:bg-primary/90">
          Confirm & Enter
        </Button>
      </div>
    </div>
  )
}




