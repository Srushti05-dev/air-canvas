'use client';
// ============================================================
// app/page.tsx — Main Air Canvas page
// Orchestrates: webcam → hand tracking → canvas → gestures → UI
// ============================================================
import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHelpCircle, FiSettings, FiGrid } from 'react-icons/fi';

// Hooks
import { useWebcam } from '@/hooks/useWebcam';
import { useHandTracker } from '@/hooks/useHandTracker';
import { useCanvas } from '@/hooks/useCanvas';
import { useGestures } from '@/hooks/useGestures';
import { useFPS } from '@/hooks/useFPS';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useVoiceCommands } from '@/hooks/useVoiceCommands';
import { useIndexedDB } from '@/hooks/useIndexedDB';

// Stores
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { useCanvasStore } from '@/store/canvasStore';

// Components
import { LoadingScreen } from '@/components/LoadingScreen';
import { ParticleBackground } from '@/components/ParticleBackground';
import { ScanLines } from '@/components/ScanLines';
import { WebcamFeed } from '@/components/WebcamFeed';
import { HandTracker } from '@/components/HandTracker';
import { CanvasLayer } from '@/components/CanvasLayer';
import { NeonTrail } from '@/components/NeonTrail';
import { Toolbar } from '@/components/Toolbar';
import { SettingsPanel } from '@/components/SettingsPanel';
import { GestureDetector } from '@/components/GestureDetector';
import { GestureHint } from '@/components/GestureHint';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export default function AirCanvasPage() {
  const { settings } = useSettingsStore();
  const {
    setSettingsOpen, setGestureHintOpen,
    setHandDetected, setStatusMessage,
  } = useUiStore();
  const { strokes, brushStyle } = useCanvasStore();

  // Canvas dimensions (match video)
  const [dimensions, setDimensions] = useState({ width: 1280, height: 720 });

  // Canvas refs
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // ── Webcam ──────────────────────────────────────────────
  const { videoRef, cameras, selectedCameraId, isLoading, error, switchCamera, isMirrored, toggleMirror } =
    useWebcam(settings.cameraResolution, settings.cameraId, settings.mirrorMode);

  // ── Hand Tracking ────────────────────────────────────────
  const trackerState = useHandTracker(
    videoRef as React.RefObject<HTMLVideoElement>,
    settings.detectionConfidence,
    true
  );

  // Sync hand detection status to store
  useEffect(() => {
    const detected = trackerState.hands.length > 0;
    setHandDetected(detected, trackerState.hands.length);
    if (!detected) setStatusMessage('Waiting for hand…');
    else setStatusMessage(`${trackerState.hands.length} hand${trackerState.hands.length > 1 ? 's' : ''} detected`);
  }, [trackerState.hands, setHandDetected, setStatusMessage]);

  // ── Gesture Recognition ──────────────────────────────────
  useGestures(trackerState.hands);

  // ── Canvas Drawing ───────────────────────────────────────
  useCanvas(
    drawingCanvasRef as React.RefObject<HTMLCanvasElement>,
    previewCanvasRef as React.RefObject<HTMLCanvasElement>,
    trackerState.hands,
    dimensions.width,
    dimensions.height
  );

  // ── Performance & Extras ─────────────────────────────────
  useFPS();
  useKeyboardShortcuts(drawingCanvasRef as React.RefObject<HTMLCanvasElement>);
  useVoiceCommands(settings.voiceCommands, drawingCanvasRef as React.RefObject<HTMLCanvasElement>);
  useIndexedDB(strokes, settings.autoSave);

  // ── Responsive: track container size ────────────────────
  useEffect(() => {
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width: Math.round(width), height: Math.round(height) });
      }
    });
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  return (
    <ErrorBoundary>
      <div className="relative w-screen h-screen overflow-hidden bg-[#020817]" id="air-canvas-app">
        {/* ── Background effects ── */}
        {settings.showParticles && <ParticleBackground />}
        {settings.showScanLines && <ScanLines />}

        {/* ── Loading Screen ── */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 z-50"
            >
              <LoadingScreen />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Main Canvas Container ── */}
        <div
          ref={containerRef}
          className="absolute inset-0 z-10"
          style={{ display: isLoading ? 'none' : 'block' }}
        >
          {/* Video feed */}
          <WebcamFeed
            videoRef={videoRef as React.RefObject<HTMLVideoElement>}
            isMirrored={isMirrored}
            cameras={cameras}
            selectedCameraId={selectedCameraId}
            onSwitchCamera={switchCamera}
            error={error}
          />

          {/* Drawing canvases */}
          <CanvasLayer
            width={dimensions.width}
            height={dimensions.height}
            drawingCanvasRef={drawingCanvasRef as React.RefObject<HTMLCanvasElement>}
            previewCanvasRef={previewCanvasRef as React.RefObject<HTMLCanvasElement>}
          />

          {/* Hand landmark overlay */}
          {(settings.showLandmarks || settings.showSkeleton) && (
            <HandTracker
              hands={trackerState.hands}
              width={dimensions.width}
              height={dimensions.height}
              isMirrored={isMirrored}
            />
          )}

          {/* Neon trail */}
          {settings.showNeonTrail && trackerState.hands.length > 0 && (
            <NeonTrail
              hands={trackerState.hands}
              width={dimensions.width}
              height={dimensions.height}
              isMirrored={isMirrored}
              color={brushStyle.color}
            />
          )}
        </div>

        {/* ── Top HUD bar ── */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="glass-panel rounded-full px-6 py-2 flex items-center gap-4"
          >
            {/* Logo */}
            <div className="flex items-center gap-2">
              <motion.div
                className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <span className="text-[10px]">✦</span>
              </motion.div>
              <span className="text-cyan-300 text-xs font-mono tracking-widest">AIR CANVAS</span>
            </div>

            <div className="w-px h-4 bg-cyan-500/30" />

            {/* Status */}
            <StatusMessage />

            <div className="w-px h-4 bg-cyan-500/30" />

            {/* Action buttons */}
            <div className="flex gap-1">
              <HudButton
                id="hud-gestures"
                icon={<FiHelpCircle size={14} />}
                label="Gestures"
                onClick={() => setGestureHintOpen(true)}
              />
              <HudButton
                id="hud-mirror"
                icon={<FiGrid size={14} />}
                label="Mirror"
                onClick={toggleMirror}
              />
              <HudButton
                id="hud-settings"
                icon={<FiSettings size={14} />}
                label="Settings"
                onClick={() => setSettingsOpen(true)}
              />
            </div>
          </motion.div>
        </div>

        {/* ── Floating Toolbar ── */}
        {!isLoading && (
          <Toolbar drawingCanvasRef={drawingCanvasRef as React.RefObject<HTMLCanvasElement>} />
        )}

        {/* ── Overlays / Modals ── */}
        <GestureDetector />
        <GestureHint />
        <SettingsPanel />
      </div>
    </ErrorBoundary>
  );
}

// ── HUD Status message ─────────────────────────────────────
function StatusMessage() {
  const { statusMessage, handDetected } = useUiStore();
  return (
    <motion.span
      key={statusMessage}
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className={`text-[10px] font-mono ${handDetected ? 'text-green-400' : 'text-cyan-600'}`}
    >
      {statusMessage}
    </motion.span>
  );
}

// ── HUD icon button ────────────────────────────────────────
function HudButton({
  id, icon, label, onClick,
}: {
  id: string; icon: React.ReactNode; label: string; onClick: () => void;
}) {
  return (
    <motion.button
      id={id}
      onClick={onClick}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="p-1.5 rounded-lg hover:bg-cyan-500/10 text-cyan-500 hover:text-cyan-300 transition-colors"
      title={label}
    >
      {icon}
    </motion.button>
  );
}
