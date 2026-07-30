'use client';
// ============================================================
// components/GestureHint.tsx — Gesture guide modal
// ============================================================
import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { useUiStore } from '@/store/uiStore';

const GESTURES = [
  { emoji: '🤏', name: 'Pinch', action: 'Start drawing', gesture: 'pinch' },
  { emoji: '🖐️', name: 'Open Palm', action: 'Pause / hover', gesture: 'open_palm' },
  { emoji: '☝️', name: 'Point', action: 'Draw freely', gesture: 'pointing' },
  { emoji: '👍', name: 'Thumb Up', action: 'Clear confirm', gesture: 'thumb_up' },
  { emoji: '✌️', name: 'Victory', action: 'Undo last stroke', gesture: 'victory' },
  { emoji: '🤟', name: '3 Fingers', action: 'Redo stroke', gesture: 'three_fingers' },
  { emoji: '✊', name: 'Fist', action: 'Toggle eraser', gesture: 'fist' },
];

export function GestureHint() {
  const { isGestureHintOpen, setGestureHintOpen, currentGesture } = useUiStore();

  return (
    <AnimatePresence>
      {isGestureHintOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setGestureHintOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="glass-panel rounded-2xl p-6 w-full max-w-md border border-cyan-500/30">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-cyan-400 font-mono tracking-widest text-sm">GESTURE COMMANDS</h3>
                <button
                  onClick={() => setGestureHintOpen(false)}
                  className="text-cyan-600 hover:text-cyan-400 p-1 hover:bg-cyan-500/10 rounded"
                >
                  <FiX />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {GESTURES.map((g) => (
                  <motion.div
                    key={g.gesture}
                    className={`flex items-center gap-3 p-2 rounded-lg transition-all ${
                      currentGesture === g.gesture
                        ? 'bg-cyan-500/20 border border-cyan-400/50'
                        : 'hover:bg-cyan-500/5'
                    }`}
                    animate={currentGesture === g.gesture ? { scale: [1, 1.02, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    <span className="text-2xl w-10 text-center">{g.emoji}</span>
                    <div className="flex-1">
                      <div className="text-xs text-cyan-300 font-mono">{g.name}</div>
                      <div className="text-[10px] text-cyan-600">{g.action}</div>
                    </div>
                    {currentGesture === g.gesture && (
                      <span className="text-[10px] text-green-400 font-mono animate-pulse">ACTIVE</span>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
