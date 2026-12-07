"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Card } from "./ui";
import { usePilegacy } from "@/contexts/pilegacy-context";
import { getTranslation, type Language } from "@/lib/pilegacy/i18n";

type GestureStep = "turn-right" | "turn-left" | "look-up" | "look-down" | "smile" | "complete";

function gestureConfigFor(language: Language): Record<GestureStep, { label: string; instruction: string; duration: number }> {
  const t = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);
  return {
    "turn-right": { label: t("faceGestureTurnRight"), instruction: t("faceInstructTurnRight"), duration: 3000 },
    "turn-left": { label: t("faceGestureTurnLeft"), instruction: t("faceInstructTurnLeft"), duration: 3000 },
    "look-up": { label: t("faceGestureLookUp"), instruction: t("faceInstructLookUp"), duration: 3000 },
    "look-down": { label: t("faceGestureLookDown"), instruction: t("faceInstructLookDown"), duration: 3000 },
    smile: { label: t("faceGestureSmile"), instruction: t("faceInstructSmile"), duration: 3000 },
    complete: { label: t("faceGestureComplete"), instruction: "", duration: 0 },
  };
}

const GESTURE_SEQUENCE: GestureStep[] = ["turn-right", "turn-left", "look-up", "look-down", "smile", "complete"];

type FaceVerificationProps = {
  onComplete: (videoBlob: Blob, faceSnapshot: string) => void;
  onCancel: () => void;
};

declare global {
  interface Window {
    activeStream?: MediaStream;
  }
}

export function FaceVerification({ onComplete, onCancel }: FaceVerificationProps) {
  const { language } = usePilegacy();
  const t = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const snapshotRef = useRef<string>("");
  const [isScanning, setIsScanning] = useState(false);
  const [currentGestureIndex, setCurrentGestureIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);

  const gestureConfigMap = gestureConfigFor(language);
  const currentGesture = GESTURE_SEQUENCE[currentGestureIndex];
  const gestureConfig = gestureConfigMap[currentGesture];

  // Chụp 1 khung ảnh nhỏ (đã nén) từ camera để Admin đối soát - không lưu video thô
  const captureSnapshot = (): string => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return "";
    const size = 240;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const side = Math.min(vw, vh);
    const sx = (vw - side) / 2;
    const sy = (vh - side) / 2;
    try {
      ctx.drawImage(video, sx, sy, side, side, 0, 0, size, size);
      return canvas.toDataURL("image/jpeg", 0.7);
    } catch {
      return "";
    }
  };

  // Chụp ảnh đại diện lúc mỉm cười (khung hình rõ nét, thân thiện nhất)
  useEffect(() => {
    if (!isScanning || currentGesture !== "smile") return;
    const timer = setTimeout(() => {
      const shot = captureSnapshot();
      if (shot) snapshotRef.current = shot;
    }, 1200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isScanning, currentGesture]);

  // Initialize camera stream once when component mounts
  useEffect(() => {
    const initializeCamera = async () => {
      try {
        setIsInitializing(true);
        setError(null);
        setPermissionDenied(false);

        // Nếu stream đã tồn tại, reuse - KHÔNG gọi getUserMedia lại
        if (window.activeStream && videoRef.current) {
          console.log("[v0] Reusing existing stream");
          videoRef.current.srcObject = window.activeStream;
          videoRef.current.onloadedmetadata = () => {
            console.log("[v0] Stream metadata loaded");
            if (canvasRef.current && videoRef.current) {
              canvasRef.current.width = videoRef.current.videoWidth;
              canvasRef.current.height = videoRef.current.videoHeight;
            }
          };
          try {
            await videoRef.current.play();
            console.log("[v0] Video playing successfully");
          } catch (playErr) {
            console.log("[v0] Play error (non-critical):", playErr);
          }
          setIsInitializing(false);
          return;
        }

        // Gọi getUserMedia lần đầu tiên
        console.log("[v0] Requesting camera permission");
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });

        console.log("[v0] Stream acquired, storing globally");
        window.activeStream = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            console.log("[v0] Metadata loaded, setting canvas dimensions");
            if (canvasRef.current && videoRef.current) {
              canvasRef.current.width = videoRef.current.videoWidth;
              canvasRef.current.height = videoRef.current.videoHeight;
            }
          };
          
          try {
            await videoRef.current.play();
            console.log("[v0] Video playing successfully");
          } catch (playErr) {
            console.log("[v0] Play error:", playErr);
            throw new Error(`Play error: ${playErr instanceof Error ? playErr.message : String(playErr)}`);
          }
        }
      } catch (err) {
        console.log("[v0] Camera init error:", err);
        if (err instanceof DOMException) {
          if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
            setPermissionDenied(true);
            setError(t("facePermissionDenied"));
          } else if (err.name === "NotFoundError") {
            setError(t("faceNoCamera"));
          } else if (err.name === "NotReadableError") {
            setError(t("faceCameraBusy"));
          } else {
            setError(t("faceCameraError").replace("{msg}", err.message));
          }
        } else {
          const message = err instanceof Error ? err.message : t("faceCantOpenCamera");
          setError(t("faceGenericError").replace("{msg}", message));
        }
      } finally {
        setIsInitializing(false);
      }
    };

    initializeCamera();

    return () => {
      // KHÔNG STOP STREAM - giữ lại để reuse
    };
  }, []);

  // Start recording when isScanning changes - tái sử dụng window.activeStream
  useEffect(() => {
    if (!isScanning) return;

    const startRecording = async () => {
      try {
        // Tái sử dụng stream toàn cục - KHÔNG gọi getUserMedia lại
        if (!window.activeStream) {
          setError(t("faceStreamUnavailable"));
          setIsScanning(false);
          return;
        }

        const stream = window.activeStream;

        // Video ref đã gắn stream từ initialization, chỉ cần phát
        if (videoRef.current && videoRef.current.srcObject !== stream) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        chunksRef.current = [];

        // Tạo MediaRecorder từ stream toàn cục
        try {
          recorderRef.current = new MediaRecorder(stream, {
            mimeType: "video/webm;codecs=vp9,opus",
          });
        } catch {
          try {
            recorderRef.current = new MediaRecorder(stream, {
              mimeType: "video/webm",
            });
          } catch {
            recorderRef.current = new MediaRecorder(stream);
          }
        }

        recorderRef.current.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunksRef.current.push(event.data);
          }
        };

        recorderRef.current.start();
        setCurrentGestureIndex(0);
      } catch (err) {
        setIsScanning(false);
        const message = err instanceof Error ? err.message : t("faceCantRecord");
        setError(t("faceGenericError").replace("{msg}", message));
      }
    };

    startRecording();
  }, [isScanning]);

  useEffect(() => {
    if (!isScanning || currentGesture === "complete") return;

    const duration = gestureConfig.duration;
    setTimeRemaining(duration);

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        const next = prev - 100;
        if (next <= 0) {
          clearInterval(interval);
          setCurrentGestureIndex((i) => i + 1);
          return 0;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isScanning, currentGesture, gestureConfig.duration]);

  useEffect(() => {
    if (!isScanning || currentGesture !== "complete") return;

    const finishRecording = async () => {
      if (recorderRef.current && recorderRef.current.state === "recording") {
        recorderRef.current.stop();

        recorderRef.current.onstop = () => {
          const videoBlob = new Blob(chunksRef.current, { type: "video/webm" });

          // KHÔNG stop stream - giữ stream toàn cục để tái sử dụng
          // Stream được lưu trong window.activeStream và sẽ được tái sử dụng

          // Đảm bảo luôn có ảnh đại diện, dù chưa chụp được lúc mỉm cười
          const finalSnapshot = snapshotRef.current || captureSnapshot();

          onComplete(videoBlob, finalSnapshot);
          setIsScanning(false);
        };
      }
    };

    finishRecording();
  }, [isScanning, currentGesture, onComplete]);

  const renderGestureOverlay = () => {
    const width = videoRef.current?.videoWidth || 1280;
    const height = videoRef.current?.videoHeight || 720;
    const circleRadius = Math.min(width / 4, height / 4);
    const centerX = width / 2;
    const centerY = height / 2;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Vẽ khung tròn cơ bản (trắng nhạt, sát mép)
    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(centerX, centerY, circleRadius, 0, 2 * Math.PI);
    ctx.stroke();

    // Vẽ viền xanh lá cây động theo cử chỉ - sát mép vòng tròn
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (currentGesture === "turn-right") {
      // Nửa vòng tròn bên PHẢI (từ trên xuống)
      ctx.beginPath();
      ctx.arc(centerX, centerY, circleRadius, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    } else if (currentGesture === "turn-left") {
      // Nửa vòng tròn bên TRÁI (từ dưới lên)
      ctx.beginPath();
      ctx.arc(centerX, centerY, circleRadius, Math.PI / 2, (3 * Math.PI) / 2);
      ctx.stroke();
    } else if (currentGesture === "look-up") {
      // Nửa vòng tròn bên TRÊN
      ctx.beginPath();
      ctx.arc(centerX, centerY, circleRadius, Math.PI, 2 * Math.PI);
      ctx.stroke();
    } else if (currentGesture === "look-down") {
      // Nửa vòng tròn bên DƯỚI
      ctx.beginPath();
      ctx.arc(centerX, centerY, circleRadius, 0, Math.PI);
      ctx.stroke();
    } else if (currentGesture === "smile") {
      // Toàn bộ vòng tròn 360 độ với hiệu ứng sáng chói
      ctx.shadowColor = "rgba(34, 197, 94, 0.8)";
      ctx.shadowBlur = 30;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, circleRadius, 0, 2 * Math.PI);
      ctx.stroke();

      // Vẽ lớp viền thứ 2 để tăng hiệu ứng sáng
      ctx.strokeStyle = "rgba(34, 197, 94, 0.6)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(centerX, centerY, circleRadius + 8, 0, 2 * Math.PI);
      ctx.stroke();

      ctx.shadowColor = "transparent";
    }
  };

  useEffect(() => {
    if (!isScanning) return;

    const animationFrame = setInterval(() => {
      renderGestureOverlay();
    }, 30);

    return () => clearInterval(animationFrame);
  }, [isScanning, currentGesture, videoRef.current?.videoWidth, videoRef.current?.videoHeight]);

  const progress = ((currentGestureIndex + 1) / GESTURE_SEQUENCE.length) * 100;
  const timePercentage = (timeRemaining / gestureConfig.duration) * 100;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <div className="flex items-center justify-between border-b border-border bg-card p-4">
        <h2 className="pl-title-purple text-lg font-bold">{t("faceTitle")}</h2>
        {isScanning && <span className="text-sm text-muted-foreground">{currentGestureIndex + 1} / 5</span>}
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="h-full w-full object-cover"
          aria-label="Camera preview"
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
          aria-label="Gesture overlay"
        />

        {isScanning && currentGesture !== "complete" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 px-4">
            <div className="space-y-4 text-center">
              <h3 className="text-2xl font-bold text-white">{gestureConfig.label}</h3>
              <p className="text-lg text-white/80">{gestureConfig.instruction}</p>

              <div className="mx-auto w-32">
                <div className="relative h-32 w-32 rounded-full border-4 border-white/30 bg-white/10 flex items-center justify-center">
                  <svg
                    className="absolute h-full w-full"
                    viewBox="0 0 100 100"
                    style={{
                      transform: `rotate(${360 - (timePercentage * 3.6)}deg)`,
                      transition: "transform 0.1s linear",
                    }}
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="#22c55e"
                      strokeWidth="3"
                      strokeDasharray={`${(timePercentage / 100) * 282.7} 282.7`}
                    />
                  </svg>
                  <span className="text-3xl font-bold text-white">{Math.ceil(timeRemaining / 1000)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="border-t border-destructive bg-destructive/10 p-4">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <div className="border-t border-border bg-card p-4 space-y-4">
        {permissionDenied && (
          <div className="space-y-3 rounded-lg bg-destructive/10 p-3 border border-destructive">
            <p className="text-sm font-medium text-destructive">{t("facePermissionTitle")}</p>
            <p className="text-xs text-destructive/80">
              {t("facePermissionDesc")}
            </p>
          </div>
        )}

        {error && !permissionDenied && (
          <div className="rounded-lg bg-destructive/10 p-3 border border-destructive">
            <p className="text-xs text-destructive">{error}</p>
          </div>
        )}

        {isScanning && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{t("faceScanProgress")}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex gap-2">
          {!isScanning ? (
            <>
              <Button full variant="outline" onClick={onCancel}>
                {t("faceCancel")}
              </Button>
              <Button full onClick={() => setIsScanning(true)}>
                {error ? t("faceRetry") : t("faceStartScan")}
              </Button>
            </>
          ) : (
            <Button full variant="outline" onClick={onCancel} disabled>
              {t("faceRecording")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
