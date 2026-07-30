'use client';
// ============================================================
// components/WebcamFeed.tsx — Webcam display with mirror + camera select
// ============================================================
import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCamera, FiRefreshCw } from 'react-icons/fi';

interface Props {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isMirrored: boolean;
  cameras: MediaDeviceInfo[];
  selectedCameraId: string;
  onSwitchCamera: (id: string) => void;
  error: string | null;
}

export function WebcamFeed({
  videoRef,
  isMirrored,
  cameras,
  selectedCameraId,
  onSwitchCamera,
  error,
}: Props) {
  return (
    <div className="relative w-full h-full">
      {/* Video element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          transform: isMirrored ? 'scaleX(-1)' : 'none',
          filter: 'brightness(0.7) saturate(0.9)',
        }}
      />

      {/* Error overlay */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10">
          <div className="text-center text-cyan-400">
            <FiCamera className="mx-auto text-4xl mb-2" />
            <p className="text-sm font-mono">{error}</p>
          </div>
        </div>
      )}

      {/* Camera selector */}
      {cameras.length > 1 && (
        <div className="absolute bottom-3 left-3 z-20">
          <select
            value={selectedCameraId}
            onChange={(e) => onSwitchCamera(e.target.value)}
            className="glass-panel text-xs text-cyan-300 px-2 py-1 rounded border border-cyan-500/30 bg-black/40 cursor-pointer"
          >
            {cameras.map((cam, i) => (
              <option key={cam.deviceId} value={cam.deviceId} className="bg-[#020817]">
                {cam.label || `Camera ${i + 1}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Mirror indicator */}
      <div className="absolute top-3 left-3 z-20">
        <div className="flex items-center gap-1 text-xs text-cyan-500 font-mono">
          <FiRefreshCw size={10} />
          {isMirrored ? 'MIRRORED' : 'NORMAL'}
        </div>
      </div>

      {/* Corner brackets — JARVIS UI element */}
      {['top-left', 'top-right', 'bottom-left', 'bottom-right'].map((pos) => {
        const [v, h] = pos.split('-');
        return (
          <div
            key={pos}
            className={`absolute ${v === 'top' ? 'top-0' : 'bottom-0'} ${
              h === 'left' ? 'left-0' : 'right-0'
            } w-6 h-6 z-20`}
          >
            <div
              className="w-full h-full"
              style={{
                borderTop: v === 'top' ? '2px solid rgba(0,212,255,0.6)' : 'none',
                borderBottom: v === 'bottom' ? '2px solid rgba(0,212,255,0.6)' : 'none',
                borderLeft: h === 'left' ? '2px solid rgba(0,212,255,0.6)' : 'none',
                borderRight: h === 'right' ? '2px solid rgba(0,212,255,0.6)' : 'none',
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
