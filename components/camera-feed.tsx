"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import { Camera, CameraOff, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface DetectedFace {
  id: string
  x: number
  y: number
  width: number
  height: number
  confidence: number
}

interface CameraFeedProps {
  onFaceDetected?: (faces: DetectedFace[]) => void
  isScanning: boolean
  onCameraStateChange?: (isActive: boolean) => void
  stopCameraRef?: React.MutableRefObject<(() => void) | null>
}

export function CameraFeed({
  onFaceDetected,
  isScanning,
  onCameraStateChange,
  stopCameraRef,
}: CameraFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [isCameraActive, setIsCameraActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [detectedFaces, setDetectedFaces] = useState<DetectedFace[]>([])

  const stopCamera = useCallback(() => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          track.stop()
        })
        streamRef.current = null
      }

      if (videoRef.current) {
        videoRef.current.pause()
        videoRef.current.srcObject = null
      }

      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d")
        if (ctx) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
        }
      }

      setIsCameraActive(false)
      setDetectedFaces([])
      setError(null)
      onCameraStateChange?.(false)
    } catch (err) {
      console.error("Error stopping camera:", err)
    }
  }, [onCameraStateChange])

  const startCamera = useCallback(async () => {
    try {
      // Important: fully clean old stream first
      stopCamera()

      setError(null)

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream

        // Wait for metadata, then play
        await new Promise<void>((resolve) => {
          if (!videoRef.current) {
            resolve()
            return
          }

          videoRef.current.onloadedmetadata = () => resolve()
        })

        await videoRef.current.play()
      }

      setIsCameraActive(true)
      onCameraStateChange?.(true)
    } catch (err) {
      console.error("Camera error:", err)
      setError("Unable to access camera. Please grant permission.")
      setIsCameraActive(false)
      onCameraStateChange?.(false)
    }
  }, [stopCamera, onCameraStateChange])

  useEffect(() => {
    if (stopCameraRef) {
      stopCameraRef.current = stopCamera
    }

    return () => {
      if (stopCameraRef) {
        stopCameraRef.current = null
      }
    }
  }, [stopCamera, stopCameraRef])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [stopCamera])

  // Simulated face detection
  useEffect(() => {
    if (!isScanning || !isCameraActive) return

    const interval = setInterval(() => {
      const mockFaces: DetectedFace[] = [
        {
          id: "face-1",
          x: 180 + Math.random() * 20,
          y: 120 + Math.random() * 20,
          width: 200,
          height: 240,
          confidence: 0.92 + Math.random() * 0.07,
        },
      ]

      setDetectedFaces(mockFaces)
      onFaceDetected?.(mockFaces)
    }, 500)

    return () => clearInterval(interval)
  }, [isScanning, isCameraActive, onFaceDetected])

  // Draw overlay
  useEffect(() => {
    if (!canvasRef.current) return
    const ctx = canvasRef.current.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)

    if (isScanning && detectedFaces.length > 0) {
      detectedFaces.forEach((face) => {
        ctx.strokeStyle = "#4ade80"
        ctx.lineWidth = 2
        ctx.setLineDash([])
        ctx.strokeRect(face.x, face.y, face.width, face.height)

        const cornerLength = 20
        ctx.lineWidth = 3

        ctx.beginPath()
        ctx.moveTo(face.x, face.y + cornerLength)
        ctx.lineTo(face.x, face.y)
        ctx.lineTo(face.x + cornerLength, face.y)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(face.x + face.width - cornerLength, face.y)
        ctx.lineTo(face.x + face.width, face.y)
        ctx.lineTo(face.x + face.width, face.y + cornerLength)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(face.x, face.y + face.height - cornerLength)
        ctx.lineTo(face.x, face.y + face.height)
        ctx.lineTo(face.x + cornerLength, face.y + face.height)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(face.x + face.width - cornerLength, face.y + face.height)
        ctx.lineTo(face.x + face.width, face.y + face.height)
        ctx.lineTo(face.x + face.width, face.y + face.height - cornerLength)
        ctx.stroke()

        ctx.fillStyle = "#4ade80"
        ctx.font = "12px monospace"
        ctx.fillText(`${(face.confidence * 100).toFixed(1)}%`, face.x, face.y - 8)
      })
    }
  }, [detectedFaces, isScanning])

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-secondary">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="h-full w-full object-cover"
      />

      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        className="absolute inset-0 h-full w-full"
      />

      {!isCameraActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-secondary/90">
          <div className="rounded-full bg-muted p-6">
            <Camera className="h-12 w-12 text-muted-foreground" />
          </div>

          {error ? (
            <div className="text-center">
              <p className="mb-2 text-sm text-destructive">{error}</p>
              <Button onClick={startCamera} variant="outline" size="sm">
                <RefreshCw className="mr-2 h-4 w-4" />
                Retry
              </Button>
            </div>
          ) : (
            <Button onClick={startCamera} className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Camera className="mr-2 h-4 w-4" />
              Start Camera
            </Button>
          )}
        </div>
      )}

      <div className="absolute left-4 top-4 flex items-center gap-2">
        <div className={`h-3 w-3 rounded-full ${isCameraActive ? "bg-primary animate-pulse" : "bg-muted-foreground"}`} />
        <span className="text-xs font-medium text-foreground">
          {isCameraActive ? (isScanning ? "Scanning" : "Live") : "Offline"}
        </span>
      </div>

      {isCameraActive && (
        <Button
          onClick={stopCamera}
          variant="ghost"
          size="icon"
          className="absolute right-4 top-4 bg-secondary/80 hover:bg-secondary"
        >
          <CameraOff className="h-4 w-4" />
        </Button>
      )}

      {isScanning && detectedFaces.length > 0 && (
        <div className="absolute bottom-4 left-4 rounded-lg bg-primary/20 px-3 py-1.5 backdrop-blur">
          <span className="text-sm font-medium text-primary">
            {detectedFaces.length} face{detectedFaces.length !== 1 ? "s" : ""} detected
          </span>
        </div>
      )}
    </div>
  )
}