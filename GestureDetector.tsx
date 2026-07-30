'use client';
// ============================================================
// components/GestureDetector.tsx — Clear confirm dialog
// ============================================================
import { motion, AnimatePresence } from 'framer-motion';
import { useUiStore } from '@/store/uiStore';
import { useCanvasStore } from '@/store/canvasStore';

export function GestureDetector() {
  const { isClearConfirmOpen, setClearConfirmOpen } = useUiStore();
  const { clearCanvas } = useCanvasStore();

  const handleConfirm = () => {
    clearCanvas();
    setClearConfirmOpen(false);
  };

  return (
    <AnimatePresence>
      {isClearConfirmOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            className="fixed inset-0 flex items-center justify-center z-50"
          >
            <div className="glass-panel rounded-2xl p-8 text-center border border-red-500/30 max-w-xs w-full mx-4">
              <div className="text-4xl mb-3">👍</div>
              <h3 className="text-red-400 font-mono text-sm tracking-widest mb-2">CLEAR CANVAS?</h3>
              <p className="text-cyan-700 text-xs mb-6">This will erase all strokes. This cannot be undone.</p>
              <div className="flex gap-3">
                <button
                  id="clear-cancel"
                  onClick={() => setClearConfirmOpen(false)}
                  className="flex-1 py-2 border border-cyan-700 text-cyan-600 hover:text-cyan-400 hover:border-cyan-500 rounded-lg text-xs font-mono transition-all"
                >
                  CANCEL
                </button>
                <motion.button
                  id="clear-confirm"
                  onClick={handleConfirm}
                  whileTap={{ scale: 0.95 }}
                  className="flex-1 py-2 bg-red-500/20 border border-red-500/50 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-mono transition-all"
                >
                  CLEAR ALL
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
