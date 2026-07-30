'use client';
// ============================================================
// hooks/useWebcam.ts — Camera access, switching, mirror
// ============================================================
import { useEffect, useRef, useState, useCallback } from 'react';
import { CameraResolution } from '@/types/settings';

const RESOLUTION_MAP: Record<CameraResolution, { width: number; height: number }> = {
  '480p': { width: 854, height: 480 },
  '720p': { width: 1280, height: 720 },
  '1080p': { width: 1920, height: 1080 },
};

export interface WebcamState {
  stream: MediaStream | null;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameras: MediaDeviceInfo[];
  selectedCameraId: string;
  isLoading: boolean;
  error: string | null;
  switchCamera: (deviceId: string) => void;
  toggleMirror: () => void;
  isMirrored: boolean;
}

export function useWebcam(
  resolution: CameraResolution = '720p',
  initialCameraId = '',
  initialMirror = true
): WebcamState {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState(initialCameraId);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMirrored, setIsMirrored] = useState(initialMirror);

  const startStream = useCallback(async (deviceId?: string) => {
    setIsLoading(true);
    setError(null);

    // Stop existing stream
    stream?.getTracks().forEach(t => t.stop());

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          ...RESOLUTION_MAP[resolution],
          facingMode: deviceId ? undefined : 'user',
        },
        audio: false,
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }

      // Enumerate all cameras after permission granted
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(d => d.kind === 'videoinput');
      setCameras(videoDevices);

      if (!deviceId && videoDevices.length > 0) {
        setSelectedCameraId(videoDevices[0].deviceId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Camera access denied');
    } finally {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolution]);

  useEffect(() => {
    startStream(selectedCameraId || undefined);
    return () => {
      stream?.getTracks().forEach(t => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchCamera = useCallback((deviceId: string) => {
    setSelectedCameraId(deviceId);
    startStream(deviceId);
  }, [startStream]);

  const toggleMirror = useCallback(() => setIsMirrored(m => !m), []);

  return {
    stream,
    videoRef,
    cameras,
    selectedCameraId,
    isLoading,
    error,
    switchCamera,
    toggleMirror,
    isMirrored,
  };
}
