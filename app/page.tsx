"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { Scan, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CameraFeed } from "@/components/camera-feed"
import {
  LevelSelector,
  LevelConfirmation,
  type BuildingLevel,
  type IdentifiedUser,
} from "@/components/level-selector"
import { SecurityAlert } from "@/components/security-alert"
import { SupportRequest } from "@/components/support-request"
import { fetchAccessLevels, requestSelectedFloor } from "@/api/level_access_API"
import CancelledScreen from "@/components/cancelled-screen"

type IdentificationResult = {
  matched: boolean
  user_id: number
  name: string
  distance: number
  threshold: number
  face_box?: {
    x: number
    y: number
    w: number
    h: number
  }
}

async function identifyCurrentFrame(): Promise<IdentificationResult> {
  const video = document.querySelector("video") as HTMLVideoElement | null

  if (!video) {
    throw new Error("Camera video not found.")
  }

  if (video.videoWidth === 0 || video.videoHeight === 0) {
    throw new Error("Camera is not ready yet.")
  }

  const canvas = document.createElement("canvas")
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight

  const ctx = canvas.getContext("2d")
  if (!ctx) {
    throw new Error("Could not create canvas context.")
  }

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.95)
  )

  if (!blob) {
    throw new Error("Could not capture image.")
  }

  const formData = new FormData()
  formData.append("file", blob, "capture.jpg")

  const response = await fetch("http://127.0.0.1:8000/identification/identify", {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    let message = "Identification failed"

    try {
      const error = await response.json()
      message = error.detail || message
    } catch {}

    throw new Error(message)
  }

  return response.json()
}

type AppState =
  | "idle"
  | "scanning"
  | "level-select"
  | "cancelled"
  | "confirmed"
  | "unrecognized"
  | "support"

export default function FaceRecognitionApp() {
  const [isScanning, setIsScanning] = useState(false)
  const [isIdentifying, setIsIdentifying] = useState(false)
  const [appState, setAppState] = useState<AppState>("idle")
  const [identifiedUser, setIdentifiedUser] = useState<IdentifiedUser | null>(null)
  const [selectedLevel, setSelectedLevel] = useState<BuildingLevel | null>(null)
  const [isCameraActive, setIsCameraActive] = useState(false)

  const stopCameraRef = useRef<(() => void) | null>(null)
  const identificationStartedRef = useRef(false)

  useEffect(() => {
    console.log("APP STATE CHANGED:", appState)
  }, [appState])

  useEffect(() => {
    console.log("IDENTIFIED USER CHANGED:", identifiedUser)
  }, [identifiedUser])

  const handleFaceDetected = useCallback(async () => {
    if (!isScanning) return
    if (identificationStartedRef.current) return

    identificationStartedRef.current = true
    setIsIdentifying(true)

    try {
      const result = await identifyCurrentFrame()

      console.log("Identification result:", result)

      setIsScanning(false)
      stopCameraRef.current?.()

      if (result.matched) {
        let accessLvls: BuildingLevel[] = []

        try{
          const rawLevels = await fetchAccessLevels(Number(result.user_id))
          accessLvls = rawLevels.map((level: any) => ({
          id: Number(level.id),
          name: level.floor_name,
          floor: level.floor_number,
          description: level.rooms,
        }))

        } catch (accessError) {
          console.error("Person identified but failed to fetch access levels:", accessError)
        }
            

        const user: IdentifiedUser = {
          id: result.user_id,
          name: result.name,
          distance: result.distance,
          accessLevels: accessLvls,
        }

        setIdentifiedUser(user)
        setAppState("level-select")
      } else {
        setIdentifiedUser(null)
        setAppState("unrecognized")
      }
    } catch (err) {
      console.error("Identification failed:", err)
      setIsScanning(false)
      stopCameraRef.current?.()
      setIdentifiedUser(null)
      setAppState("unrecognized")
    } finally {
      setIsIdentifying(false)
    }
  }, [isScanning])

  useEffect(() => {
    if (appState === "confirmed") {
      const timer = setTimeout(() => {
        resetFlow()
      }, 5000)

      return () => clearTimeout(timer)
    }
  }, [appState])

  const resetFlow = () => {
    setAppState("idle")
    setIsScanning(false)
    setIsIdentifying(false)
    setIdentifiedUser(null)
    setSelectedLevel(null)
    identificationStartedRef.current = false
  }

  const startScan = () => {
    setAppState("scanning")
    setIsScanning(true)
    setIsIdentifying(false)
    setIdentifiedUser(null)
    setSelectedLevel(null)
    identificationStartedRef.current = false
  }

  const handleSelectLevel = async(level: BuildingLevel) => {

    if(!identifiedUser) return;
     await requestSelectedFloor(
        identifiedUser.id,
        parseInt(level.id)
    );

    setSelectedLevel(level)
    setAppState("confirmed")
  }

  const handleConfirmEntry = () => {
    resetFlow()
  }

  

  const handleUserCancelled = () => {
  fetch("http://127.0.0.1:8000/access-requests/cancelled", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_id: identifiedUser?.id,
    }),
  }).catch(console.error);

  setAppState("cancelled");
};


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Scan className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">FaceID Pro</h1>
        <p className="mt-1 text-sm text-muted-foreground">Building Access System</p>
      </div>

      <div className="w-full max-w-xl">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          {(appState === "idle" || appState === "scanning") && (
            <CameraFeed
              isScanning={isScanning}
              onFaceDetected={handleFaceDetected}
              onCameraStateChange={setIsCameraActive}
              stopCameraRef={stopCameraRef}
            />
          )}

          {appState === "idle" && isCameraActive && (
            <div className="absolute bottom-6 left-0 right-0 flex justify-center px-6">
              <Button
                onClick={startScan}
                size="lg"
                className="h-14 gap-3 px-8 text-lg shadow-lg active:scale-95 transition-transform touch-manipulation"
              >
                <Scan className="h-6 w-6" />
                Start Face Scan
              </Button>
            </div>
          )}

          {appState === "scanning" && isIdentifying && (
          <div className="absolute top-4 right-4 z-20">
            <div className="flex items-center gap-3 rounded-xl bg-background/80 px-4 py-3 backdrop-blur-md shadow-lg border border-border">
              
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted border-t-primary" />

              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">
                  Identifying...
                </span>

                <span className="text-xs text-muted-foreground">
                  Hold still
                </span>
              </div>

            </div>
          </div>
        )}

          {appState === "level-select" && identifiedUser && (
            <div className="absolute inset-0 bg-background overflow-hidden">
              <LevelSelector
                user={identifiedUser}
                onSelectLevel={handleSelectLevel}
                onCancel={handleUserCancelled}
              />
            </div>
          )}

          {appState === "cancelled" && identifiedUser && (
  <div className="absolute inset-0 bg-background overflow-hidden">
    <CancelledScreen
      user={identifiedUser}
      onDone={resetFlow}
    />
  </div>
)}


          {appState === "confirmed" && identifiedUser && selectedLevel && (
            <div className="absolute inset-0 bg-background overflow-hidden">
              <LevelConfirmation
                user={identifiedUser}
                selectedLevel={selectedLevel}
                onConfirm={handleConfirmEntry}
                onBack={() => setAppState("level-select")}
                onCancel={() => setAppState("cancelled")}
              />
            </div>
          )}

          {appState === "unrecognized" && (
            <div className="absolute inset-0 bg-background overflow-hidden">
              <SecurityAlert
                timestamp={new Date()}
                location="Main Entrance"
                onCancel={resetFlow}
              />
            </div>
          )}

          {appState === "support" && (
            <div className="absolute inset-0 bg-background overflow-hidden">
              <SupportRequest onClose={resetFlow} />
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-center">
          <Button
            variant="outline"
            onClick={() => setAppState("support")}
            className="h-12 gap-2 px-6 text-muted-foreground hover:text-foreground active:scale-95 transition-transform touch-manipulation"
          >
            <HelpCircle className="h-5 w-5" />
            Need Help?
          </Button>
        </div>
      </div>
    </div>
  )
}