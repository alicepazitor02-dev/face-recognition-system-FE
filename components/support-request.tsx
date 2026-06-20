"use client"

import { useState } from "react"
import { 
  HelpCircle, 
  UserPlus, 
  KeyRound, 
  ScanFace, 
  ChevronRight, 
  ArrowLeft,
  Send,
  CheckCircle2,
  MessageSquare
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type SupportReason = "new-account" | "request-access" | "not-recognized" | "other"

interface SupportOption {
  id: SupportReason
  label: string
  description: string
  icon: React.ReactNode
}

const supportOptions: SupportOption[] = [
  {
    id: "new-account",
    label: "Create an Account",
    description: "I'm new and need to register in the system",
    icon: <UserPlus className="h-5 w-5" />
  },
  {
    id: "request-access",
    label: "Request Level Access",
    description: "I need access to a floor not in my current plan",
    icon: <KeyRound className="h-5 w-5" />
  },
  {
    id: "not-recognized",
    label: "Face Not Recognized",
    description: "The system doesn't recognize me but I have an account",
    icon: <ScanFace className="h-5 w-5" />
  },
  {
    id: "other",
    label: "Other Issue",
    description: "I have a different problem or question",
    icon: <MessageSquare className="h-5 w-5" />
  }
]

interface SupportRequestProps {
  onClose: () => void
}

export function SupportRequest({ onClose }: SupportRequestProps) {
  const [selectedReason, setSelectedReason] = useState<SupportReason | null>(null)
  const [step, setStep] = useState<"select" | "details" | "submitted">("select")
  const [message, setMessage] = useState("")

  const handleSelectReason = (reason: SupportReason) => {
    setSelectedReason(reason)
    setStep("details")
  }

  const handleSubmit = async () => {
  try {
    const response = await fetch(
      "http://127.0.0.1:8000/support-messages/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          category: selectedReason,
          message: message || null,
        }),
      }
    )

    if (!response.ok) {
      console.error(await response.text())
      throw new Error("Could not send support request")
    }

    setStep("submitted")

  } catch (error) {
    console.error(error)
    alert("Could not send support request")
  }
}

  const handleBack = () => {
    if (step === "details") {
      setStep("select")
      setSelectedReason(null)
    } else {
      onClose()
    }
  }

  const selectedOption = supportOptions.find(opt => opt.id === selectedReason)

  return (
    <div className="flex h-full flex-col p-4">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleBack}
          className="h-8 w-8"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            {step === "select" && "Request Support"}
            {step === "details" && selectedOption?.label}
            {step === "submitted" && "Request Sent"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {step === "select" && "How can we help you today?"}
            {step === "details" && "Provide additional details"}
            {step === "submitted" && "An admin will assist you shortly"}
          </p>
        </div>
      </div>

      {/* Step: Select reason */}
      {step === "select" && (
        <div className="flex-1 space-y-2 overflow-y-auto">
          {supportOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => handleSelectReason(option.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-all",
                "hover:border-primary/50 hover:bg-primary/5"
              )}
            >
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {option.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{option.label}</p>
                <p className="text-xs text-muted-foreground truncate">{option.description}</p>
              </div>
              <ChevronRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            </button>
          ))}
        </div>
      )}

      {/* Step: Details form */}
      {step === "details" && selectedOption && (
        <div className="flex flex-1 flex-col">
          <div className="mb-4 flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary">
              {selectedOption.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{selectedOption.label}</p>
              <p className="text-xs text-muted-foreground">{selectedOption.description}</p>
            </div>
          </div>

          <div className="flex-1">
            <label className="mb-2 block text-sm font-medium text-foreground">
              Additional Details (optional)
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                selectedReason === "new-account" 
                  ? "Enter your name and department..."
                  : selectedReason === "request-access"
                  ? "Which floor/area do you need access to?"
                  : selectedReason === "not-recognized"
                  ? "When did the issue start? Any recent changes?"
                  : "Describe your issue..."
              }
              className="h-28 w-full resize-none rounded-xl border border-border bg-input p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <Button onClick={handleSubmit} className="mt-4 w-full gap-2">
            <Send className="h-4 w-4" />
            Send Request to Admin
          </Button>
        </div>
      )}

      {/* Step: Submitted confirmation */}
      {step === "submitted" && (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 text-primary">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-foreground">Request Submitted</h3>
          <p className="mb-1 text-sm text-muted-foreground">
            Your request has been sent to the admin team.
          </p>
          <p className="mb-6 text-sm text-muted-foreground">
            Please wait here - someone will assist you shortly.
          </p>

          <div className="w-full rounded-xl border border-border bg-card p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <HelpCircle className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium text-foreground">Request #{Math.random().toString(36).substring(2, 8).toUpperCase()}</p>
                <p className="text-xs text-muted-foreground">{selectedOption?.label}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-chart-4 animate-pulse" />
                <span className="text-xs text-chart-4">Pending</span>
              </div>
            </div>
          </div>

          <Button variant="outline" onClick={onClose} className="mt-6">
            Back to Scanner
          </Button>
        </div>
      )}
    </div>
  )
}
