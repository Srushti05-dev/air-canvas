'use client';
// ============================================================
// components/Toolbar.tsx — Floating holographic toolbar
// ============================================================
import { useRef } from 'react';
import { motion } from 'framer-motion';
import {
  FiRotateCcw, FiRotateCw, FiTrash2, FiSave, FiSliders,
  FiCircle, FiMinus, FiSettings, FiMaximize, FiVideo, FiVideoOff,
} from 'react-icons/fi';
import { useCanvasStore } from '@/store/canvasStore';
import { useUiStore } from '@/store/uiStore';
import { saveCanvasPNG } from '@/lib/canvasUtils';
import { FPSMonitor } from './FPSMonitor';
import { CanvasRecorder } from '@/lib/recorder';

const PALETTE_COLORS = [
  '#00d4ff', '#00ffcc', '#7c3aed', '#ff00ff',
  '#ff6600', '#ffcc00', '#00ff44', '#ffffff',
];

const BRUSH_SIZES = [2, 4, 8, 16, 24];

interface Props {
  drawingCanvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export function Toolbar({ drawingCanvasRef }: Props) {
  const {
    brushStyle, tool, setBrushStyle, setTool, undo, redo, clearCanvas,
  } = useCanvasStore();
  const {
    setSettingsOpen, setClearConfirmOpen, isFullscreen, setFullscreen,
    handDetected, handCount, currentGesture,
  } = useUiStore();

  const recorderRef = useRef(new CanvasRecorder());
  const isRecording = recorderRef.current.isRecording;

  const handleSave = () => {
    if (drawingCanvasRef.current) saveCanvasPNG(drawingCanvasRef.current);
  };

  const handleClear = () => setClearConfirmOpen(true);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  const handleRecord = async () => {
    if (!drawingCanvasRef.current) return;
    if (recorderRef.current.isRecording) {
      const blob = await recorderRef.current.stop();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `air-canvas-${Date.now()}.webm`;
      a.click();
    } else {
      recorderRef.current.start(drawingCanvasRef.current);
    }
  };

  return (
    <motion.div
      drag
      dragMomentum={false}
      initial={{ x: 20, y: 80 }}
      className="fixed z-50 select-none cursor-grab active:cursor-grabbing"
      whileDrag={{ scale: 1.02 }}
    >
      <div className="glass-panel rounded-2xl p-3 flex flex-col gap-3 w-[200px] shadow-2xl border border-cyan-500/20">
        {/* Header */}
        <div className="flex items-center justify-between">
          <span className="text-cyan-400 text-[10px] font-mono tracking-widest">JARVIS CANVAS</span>
          <FPSMonitor />
        </div>

        {/* Hand status */}
        <div className="flex items-center gap-2 text-[10px] font-mono">
          <span
            className={`w-2 h-2 rounded-full ${handDetected ? 'bg-green-400 shadow-[0_0_6px_#00ff88]' : 'bg-red-500'}`}
          />
          <span className="text-cyan-500">
            {handDetected ? `${handCount} HAND${handCount > 1 ? 'S' : ''} DETECTED` : 'NO HAND'}
          </span>
        </div>
        {currentGesture !== 'none' && (
          <div className="text-[10px] text-purple-400 font-mono uppercase tracking-wider">
            ✋ {currentGesture.replace('_', ' ')}
          </div>
        )}

        <div className="h-px bg-cyan-500/20" />

        {/* Brush size */}
        <div>
          <div className="text-[10px] text-cyan-600 font-mono mb-1.5">BRUSH SIZE</div>
          <div className="flex items-center gap-1.5">
            {BRUSH_SIZES.map((s) => (
              <button
                key={s}
                id={`brush-size-${s}`}
                onClick={() => setBrushStyle({ size: s })}
                className={`rounded-full flex items-center justify-center transition-all ${
                  brushStyle.size === s
                    ? 'ring-1 ring-cyan-400 bg-cyan-400/20'
                    : 'hover:bg-cyan-500/10'
                }`}
                style={{ width: Math.max(s + 4, 14), height: Math.max(s + 4, 14) }}
              >
                <div
                  className="rounded-full bg-cyan-400"
                  style={{
                    width: Math.min(s, 12),
                    height: Math.min(s, 12),
                    opacity: brushStyle.size === s ? 1 : 0.4,
                  }}
                />
              </button>
            ))}
          </div>
          <input
            type="range"
            min={1}
            max={40}
            value={brushStyle.size}
            onChange={(e) => setBrushStyle({ size: Number(e.target.value) })}
            className="w-full mt-2 accent-cyan-400 h-1"
          />
        </div>

        {/* Color palette */}
        <div>
          <div className="text-[10px] text-cyan-600 font-mono mb-1.5">COLOR</div>
          <div className="grid grid-cols-4 gap-1">
            {PALETTE_COLORS.map((c) => (
              <button
                key={c}
                id={`color-${c.replace('#', '')}`}
                onClick={() => { setBrushStyle({ color: c }); setTool('brush'); }}
                className={`w-8 h-8 rounded-lg transition-all ${
                  brushStyle.color === c && tool === 'brush'
                    ? 'ring-2 ring-white scale-110'
                    : 'hover:scale-105'
                }`}
                style={{
                  backgroundColor: c,
                  boxShadow: brushStyle.color === c ? `0 0 8px ${c}` : `0 0 3px ${c}40`,
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <label className="text-[10px] text-cyan-600 font-mono">CUSTOM</label>
            <input
              type="color"
              value={brushStyle.color}
              onChange={(e) => { setBrushStyle({ color: e.target.value }); setTool('brush'); }}
              className="w-8 h-6 rounded cursor-pointer bg-transparent border-0"
            />
          </div>
        </div>

        <div className="h-px bg-cyan-500/20" />

        {/* Opacity & Glow */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="text-[10px] text-cyan-600 font-mono mb-1">OPACITY</div>
            <input
              type="range" min={0.1} max={1} step={0.05}
              value={brushStyle.opacity}
              onChange={(e) => setBrushStyle({ opacity: Number(e.target.value) })}
              className="w-full accent-cyan-400 h-1"
            />
          </div>
          <div>
            <div className="text-[10px] text-cyan-600 font-mono mb-1">GLOW</div>
            <input
              type="range" min={0} max={30} step={1}
              value={brushStyle.glowIntensity}
              onChange={(e) => setBrushStyle({ glowIntensity: Number(e.target.value) })}
              className="w-full accent-purple-400 h-1"
            />
          </div>
        </div>

        <div className="h-px bg-cyan-500/20" />

        {/* Tool buttons */}
        <div className="grid grid-cols-4 gap-1">
          <ToolButton
            id="tool-eraser"
            icon={<FiMinus />}
            label="Eraser"
            active={tool === 'eraser'}
            onClick={() => setTool(tool === 'eraser' ? 'brush' : 'eraser')}
            color="orange"
          />
          <ToolButton
            id="tool-undo"
            icon={<FiRotateCcw />}
            label="Undo"
            onClick={undo}
            color="cyan"
          />
          <ToolButton
            id="tool-redo"
            icon={<FiRotateCw />}
            label="Redo"
            onClick={redo}
            color="cyan"
          />
          <ToolButton
            id="tool-save"
            icon={<FiSave />}
            label="Save"
            onClick={handleSave}
            color="green"
          />
          <ToolButton
            id="tool-clear"
            icon={<FiTrash2 />}
            label="Clear"
            onClick={handleClear}
            color="red"
          />
          <ToolButton
            id="tool-record"
            icon={isRecording ? <FiVideoOff /> : <FiVideo />}
            label={isRecording ? 'Stop' : 'Record'}
            onClick={handleRecord}
            color={isRecording ? 'red' : 'purple'}
            pulse={isRecording}
          />
          <ToolButton
            id="tool-fullscreen"
            icon={<FiMaximize />}
            label="Full"
            onClick={handleFullscreen}
            color="cyan"
          />
          <ToolButton
            id="tool-settings"
            icon={<FiSettings />}
            label="Settings"
            onClick={() => setSettingsOpen(true)}
            color="purple"
          />
        </div>

        {/* Keyboard hint */}
        <div className="text-[9px] text-cyan-800 font-mono text-center">
          ⌘Z undo · ⌘S save · E eraser
        </div>
      </div>
    </motion.div>
  );
}

interface ToolButtonProps {
  id: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  color?: 'cyan' | 'purple' | 'green' | 'red' | 'orange';
  pulse?: boolean;
}

const COLOR_MAP = {
  cyan: { bg: 'bg-cyan-500/10 hover:bg-cyan-500/20', text: 'text-cyan-400', ring: 'ring-cyan-400' },
  purple: { bg: 'bg-purple-500/10 hover:bg-purple-500/20', text: 'text-purple-400', ring: 'ring-purple-400' },
  green: { bg: 'bg-green-500/10 hover:bg-green-500/20', text: 'text-green-400', ring: 'ring-green-400' },
  red: { bg: 'bg-red-500/10 hover:bg-red-500/20', text: 'text-red-400', ring: 'ring-red-400' },
  orange: { bg: 'bg-orange-500/10 hover:bg-orange-500/20', text: 'text-orange-400', ring: 'ring-orange-400' },
};

function ToolButton({ id, icon, label, onClick, active, color = 'cyan', pulse }: ToolButtonProps) {
  const c = COLOR_MAP[color];
  return (
    <motion.button
      id={id}
      onClick={onClick}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className={`relative flex flex-col items-center justify-center gap-0.5 p-1.5 rounded-lg text-[9px] font-mono transition-all
        ${c.bg} ${c.text}
        ${active ? `ring-1 ${c.ring} bg-opacity-30` : ''}
      `}
    >
      {pulse && (
        <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
      )}
      <span className="text-base">{icon}</span>
      <span>{label}</span>
    </motion.button>
  );
}
