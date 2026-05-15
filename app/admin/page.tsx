"use client";

import { useEffect, useRef, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import * as facemesh from "@tensorflow-models/facemesh";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createUser } from "@/api/create_user_API";

const poses = [
  "Look straight",
  "Turn your head to the left",
  "Turn your head to the right",
  "Look slightly up",
  "Look slightly down",
];

type ArrowDirection = "left" | "right" | "up" | "down" | null;

type CapturedImage = {
  src: string;
  pose: string;
  valid: boolean;
  issues: string[];
};

export default function EnrollmentPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const modelRef = useRef<facemesh.FaceMesh | null>(null);
  const animationRef = useRef<number | null>(null);
  const poseIndexRef = useRef(0);

  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  const [images, setImages] = useState<(CapturedImage | null)[]>(
    Array(poses.length).fill(null)
  );

  const [faceDetected, setFaceDetected] = useState(false);
  const [poseValid, setPoseValid] = useState(false);
  const [message, setMessage] = useState("Place your face in the oval");
  const [arrow, setArrow] = useState<ArrowDirection>(null);
  const [mounted, setMounted] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [userType, setUserType] = useState("visitor");
  const [department, setDepartment] = useState("");
  const [accessStartDate, setAccessStartDate] = useState("");
  const [accessExpiryDate, setAccessExpiryDate] = useState("");
  const [selectedFloors, setSelectedFloors] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validImages = images.filter(
    (image): image is CapturedImage => image !== null && image.valid
  );

  const canSubmit =
    firstName.trim() !== "" &&
    lastName.trim() !== "" &&
    userType.trim() !== "" &&
    accessStartDate.trim() !== "" &&
    accessExpiryDate.trim() !== "" &&
    selectedFloors.length > 0 &&
    validImages.length === poses.length;

  useEffect(() => {
    poseIndexRef.current = currentPoseIndex;
  }, [currentPoseIndex]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    let stopped = false;

    async function init() {
      try {
        await tf.ready();

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: 640,
            height: 480,
            facingMode: "user",
          },
        });

        if (!videoRef.current) return;

        videoRef.current.srcObject = stream;

        await new Promise<void>((resolve) => {
          videoRef.current!.onloadeddata = () => resolve();
        });

        await videoRef.current.play();

        modelRef.current = await facemesh.load({
          maxFaces: 1,
        });

        if (!stopped) {
          detectFace();
        }
      } catch (error) {
        console.error("Camera or FaceMesh initialization failed:", error);
        setMessage("Camera or face model could not be loaded");
      }
    }

    init();

    return () => {
      stopped = true;

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      const stream = videoRef.current?.srcObject as MediaStream | null;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [mounted]);

  async function detectFace() {
    const video = videoRef.current;
    const model = modelRef.current;

    if (currentPoseIndex >= poses.length) {
      setPoseValid(false);
      setMessage("All images captured");
      setArrow(null);
      animationRef.current = requestAnimationFrame(detectFace);
      return;
    }

    if (!video || !model || video.readyState < 2) {
      animationRef.current = requestAnimationFrame(detectFace);
      return;
    }

    let predictions: facemesh.AnnotatedPrediction[] = [];

    try {
      predictions = await model.estimateFaces(video);
    } catch {
      animationRef.current = requestAnimationFrame(detectFace);
      return;
    }

    if (predictions.length === 0) {
      setFaceDetected(false);
      setPoseValid(false);
      setMessage("No face detected. Place your face in the oval");
      setArrow(null);
      animationRef.current = requestAnimationFrame(detectFace);
      return;
    }

    setFaceDetected(true);

    const keypoints = predictions[0].scaledMesh as number[][];

    const nose = keypoints[1];
    const leftCheek = keypoints[234];
    const rightCheek = keypoints[454];
    const forehead = keypoints[10];
    const chin = keypoints[152];

    const videoWidth = video.videoWidth;
    const videoHeight = video.videoHeight;

    const centerX = videoWidth / 2;
    const centerY = videoHeight / 2;

    const faceCenterX = nose[0];
    const faceCenterY = nose[1];

    const faceWidth = Math.abs(rightCheek[0] - leftCheek[0]);

    if (faceCenterX < centerX - 90 || faceCenterX > centerX + 90) {
      setPoseValid(false);
      setMessage("Move your face into the center of the oval");
      setArrow(null);
      animationRef.current = requestAnimationFrame(detectFace);
      return;
    }

    if (faceCenterY < centerY - 100) {
      setPoseValid(false);
      setMessage("Lower your face into the oval");
      setArrow(null);
      animationRef.current = requestAnimationFrame(detectFace);
      return;
    }

    if (faceCenterY > centerY + 100) {
      setPoseValid(false);
      setMessage("Raise your face into the oval");
      setArrow(null);
      animationRef.current = requestAnimationFrame(detectFace);
      return;
    }

    if (faceWidth < 150) {
      setPoseValid(false);
      setMessage("Move closer");
      setArrow(null);
      animationRef.current = requestAnimationFrame(detectFace);
      return;
    }

    if (faceWidth > 290) {
      setPoseValid(false);
      setMessage("Move farther away");
      setArrow(null);
      animationRef.current = requestAnimationFrame(detectFace);
      return;
    }

    const currentPose = poseIndexRef.current;

    const noseToLeft = Math.abs(nose[0] - leftCheek[0]);
    const noseToRight = Math.abs(rightCheek[0] - nose[0]);
    const verticalMiddle = (forehead[1] + chin[1]) / 2;

    let valid = false;

    if (currentPose === 0) {
      valid = Math.abs(noseToLeft - noseToRight) < 30;
      setMessage(valid ? "Perfect. Capture now" : "Look straight");
      setArrow(null);
    }

    if (currentPose === 1) {
      valid = noseToLeft > noseToRight * 1.3;
      setMessage(valid ? "Perfect. Capture now" : "Turn your head to the left");
      setArrow(valid ? null : "left");
    }

    if (currentPose === 2) {
      valid = noseToRight > noseToLeft * 1.3;
      setMessage(valid ? "Perfect. Capture now" : "Turn your head to the right");
      setArrow(valid ? null : "right");
    }

    if (currentPose === 3) {
      valid = nose[1] < verticalMiddle - 20;
      setMessage(valid ? "Perfect. Capture now" : "Look slightly up");
      setArrow(valid ? null : "up");
    }

    if (currentPose === 4) {
      valid = nose[1] > verticalMiddle + 20;
      setMessage(valid ? "Perfect. Capture now" : "Look slightly down");
      setArrow(valid ? null : "down");
    }

    setPoseValid(valid);
    animationRef.current = requestAnimationFrame(detectFace);
  }

  function analyzeImageQuality(imageData: ImageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;

    let brightnessSum = 0;
    const gray = new Float32Array(width * height);

    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      const brightness =
        0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

      brightnessSum += brightness;
      gray[j] = brightness;
    }

    const avgBrightness = brightnessSum / (data.length / 4);

    let sum = 0;
    let sumSq = 0;
    let count = 0;

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;

        const laplacian =
          -4 * gray[idx] +
          gray[idx - 1] +
          gray[idx + 1] +
          gray[idx - width] +
          gray[idx + width];

        sum += laplacian;
        sumSq += laplacian * laplacian;
        count++;
      }
    }

    const mean = sum / count;
    const blurScore = sumSq / count - mean * mean;

    const issues: string[] = [];

    if (avgBrightness < 70) {
      issues.push("Too dark");
    }

    if (blurScore < 100) {
      issues.push("Blurry");
    }

    return {
      valid: issues.length === 0,
      issues,
      avgBrightness,
      blurScore,
    };
  }

  function moveToNextMissingPose(updatedImages: (CapturedImage | null)[]) {
    const nextMissingIndex = updatedImages.findIndex(
      (image) => image === null || !image.valid
    );

    if (nextMissingIndex === -1) {
      setCurrentPoseIndex(poses.length);
      poseIndexRef.current = poses.length;
      setMessage("All images captured");
      setArrow(null);
      return;
    }

    setCurrentPoseIndex(nextMissingIndex);
    poseIndexRef.current = nextMissingIndex;
  }

  function captureImage() {
    const video = videoRef.current;

    if (!video || !poseValid || currentPoseIndex >= poses.length) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const quality = analyzeImageQuality(imageData);
    const imageDataUrl = canvas.toDataURL("image/png");

    const captured: CapturedImage = {
      src: imageDataUrl,
      pose: poses[currentPoseIndex],
      valid: quality.valid,
      issues: quality.issues,
    };

    const updatedImages = [...images];
    updatedImages[currentPoseIndex] = captured;
    setImages(updatedImages);

    setPoseValid(false);

    if (!quality.valid) {
      setMessage(`Please redo this photo: ${quality.issues.join(", ")}`);
      return;
    }

    setMessage("Prepare for the next pose");
    setArrow(null);
    moveToNextMissingPose(updatedImages);
  }

  function deleteImage(indexToDelete: number) {
    const updatedImages = [...images];
    updatedImages[indexToDelete] = null;

    setImages(updatedImages);
    setCurrentPoseIndex(indexToDelete);
    poseIndexRef.current = indexToDelete;

    setPoseValid(false);
    setMessage(`Redo this pose: ${poses[indexToDelete]}`);

    if (indexToDelete === 1) setArrow("left");
    else if (indexToDelete === 2) setArrow("right");
    else if (indexToDelete === 3) setArrow("up");
    else if (indexToDelete === 4) setArrow("down");
    else setArrow(null);
  }

  function toggleFloorSelection(floor: number) {
    setSelectedFloors((prev) =>
      prev.includes(floor)
        ? prev.filter((f) => f !== floor)
        : [...prev, floor]
    );
  }

  async function submitEnrollment() {
    if (!canSubmit) {
      alert(
        "Please fill in all required fields, capture all poses, and make sure all photos are valid."
      );
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      await createUser({
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        userType: userType,
        department,
        access_start: accessStartDate,
        access_end: accessExpiryDate,
        access_levels: selectedFloors.map((id) => id + 1),
        images: validImages.map((image) => image.src),
      });

      alert("User created successfully!");
    } catch (error) {
      console.error(error);
      alert("Failed to create user!");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen p-4 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-4">Create User</h1>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="bg-black border-neutral-800 text-white">
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 font-medium">First Name</label>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Last Name</label>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 font-medium">Email optional</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">Phone optional</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">User Type</label>
              <select
                value={userType}
                onChange={(e) => setUserType(e.target.value)}
                className="bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2"
              >
                <option value="employee">Employee</option>
                <option value="visitor">Visitor</option>
                <option value="contractor">Contractor</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 font-medium">
                  Access Start Date
                </label>
                <input
                  type="date"
                  value={accessStartDate}
                  onChange={(e) => setAccessStartDate(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Access Expiry Date
                </label>
                <input
                  type="date"
                  value={accessExpiryDate}
                  onChange={(e) => setAccessExpiryDate(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-black border-neutral-800 text-white">
            <CardHeader>
              <CardTitle>Department</CardTitle>
            </CardHeader>

            <CardContent>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2"
              >
                <option value="">Select department</option>
                <option value="engineering">Engineering</option>
                <option value="hr">HR</option>
                <option value="management">Management</option>
                <option value="security">Security</option>
              </select>
            </CardContent>
          </Card>

          <Card className="bg-black border-neutral-800 text-white">
            <CardHeader>
              <CardTitle>Access Levels</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {[0, 1, 2, 3].map((floor) => (
                <label key={floor} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedFloors.includes(floor)}
                    onChange={() => toggleFloorSelection(floor)}
                    className="h-5 w-5"
                  />
                  <span>Floor {floor}</span>
                </label>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="relative w-full max-w-md mb-4">
        {mounted && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full rounded-lg border scale-x-[-1]"
          />
        )}

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className={`w-56 h-72 rounded-full border-4 ${
              poseValid ? "border-green-500" : "border-white"
            }`}
          />
        </div>

        {arrow && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-7xl font-bold text-white drop-shadow-lg">
              {arrow === "left" && "←"}
              {arrow === "right" && "→"}
              {arrow === "up" && "↑"}
              {arrow === "down" && "↓"}
            </div>
          </div>
        )}

        <div className="absolute bottom-4 left-0 right-0 text-center">
          <span className="bg-black/70 text-white px-4 py-2 rounded-full text-sm">
            {message}
          </span>
        </div>
      </div>

      <div className="text-center">
        <p className="mb-2 text-lg font-medium">
          {currentPoseIndex < poses.length
            ? poses[currentPoseIndex]
            : "All images captured"}
        </p>

        <p className="mb-2">
          {faceDetected ? "Face detected ✅" : "No face detected"}
        </p>

        <button
          onClick={captureImage}
          disabled={!poseValid || currentPoseIndex >= poses.length}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          Capture
        </button>

        <p className="mt-3 text-sm text-gray-500">
          Captured {validImages.length} / {poses.length}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          {images.map((image, index) => {
            if (!image) {
              return (
                <div
                  key={index}
                  className="w-[140px] h-[130px] rounded border border-dashed border-gray-400 flex flex-col items-center justify-center text-[10px] text-gray-500"
                >
                  <p>Missing</p>
                  <p>{poses[index]}</p>
                </div>
              );
            }

            return (
              <div key={index} className="relative w-[140px]">
                <div className="relative">
                  <img
                    src={image.src}
                    alt={`Captured pose ${index + 1}`}
                    className={`w-[140px] h-[100px] object-cover rounded border-2 ${
                      image.valid ? "border-green-500" : "border-red-600"
                    }`}
                  />

                  {!image.valid && (
                    <div className="absolute inset-0 bg-black/70 text-white text-[10px] flex flex-col items-center justify-center text-center px-1 rounded">
                      <p className="font-bold">Redo photo</p>
                      {image.issues.map((issue) => (
                        <p key={issue}>❌ {issue}</p>
                      ))}
                    </div>
                  )}

                  {image.valid && (
                    <div className="absolute top-1 left-1 bg-green-600 text-white text-[10px] px-2 py-[1px] rounded">
                      OK
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => deleteImage(index)}
                  className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                >
                  ×
                </button>

                <p className="text-[10px] mt-1 text-gray-500 truncate">
                  {image.pose}
                </p>
              </div>
            );
          })}
        </div>

        <button
          onClick={submitEnrollment}
          disabled={!canSubmit || isSubmitting}
          className="mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400"
        >
          {isSubmitting ? "Creating..." : "Create User"}
        </button>
      </div>
    </div>
  );
}