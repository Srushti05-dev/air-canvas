'use client';
// ============================================================
// components/LoadingScreen.tsx — Camera init skeleton
// ============================================================
import { motion } from 'framer-motion';

interface Props { message?: string; }

export function LoadingScreen({ message = 'Initializing JARVIS Interface…' }: Props) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#020817]">
      {/* Spinning holographic ring */}
      <div className="relative w-32 h-32 mb-8">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-cyan-500/30"
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-2 rounded-full border-2 border-cyan-400/50"
          animate={{ rotate: -360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-4 rounded-full border border-cyan-300/70"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
        {/* Center glow */}
        <motion.div
          className="absolute inset-8 rounded-full bg-cyan-500/20"
          animate={{ opacity: [0.3, 0.8, 0.3], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-cyan-400 text-2xl">
          ✋
        </div>
      </div>

      {/* Scanning bar */}
      <div className="w-64 h-0.5 bg-cyan-900 rounded overflow-hidden mb-4">
        <motion.div
          className="h-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      <motion.p
        className="text-cyan-400 text-sm font-mono tracking-widest"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {message}
      </motion.p>

      {/* Status dots */}
      <div className="flex gap-2 mt-4">
        {['CAMERA', 'AI MODEL', 'CANVAS'].map((label, i) => (
          <motion.div
            key={label}
            className="flex items-center gap-1 text-xs text-cyan-600"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.5 }}
          >
            <motion.div
              className="w-1.5 h-1.5 rounded-full bg-cyan-400"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.3 }}
            />
            {label}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
