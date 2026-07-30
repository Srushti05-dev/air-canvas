'use client';
// ============================================================
// components/SettingsPanel.tsx — Sliding settings drawer
// ============================================================
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiRefreshCw } from 'react-icons/fi';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';

export function SettingsPanel() {
  const { settings, updateSettings, resetSettings } = useSettingsStore();
  const { isSettingsOpen, setSettingsOpen } = useUiStore();

  return (
    <AnimatePresence>
      {isSettingsOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            onClick={() => setSettingsOpen(false)}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-80 z-50 glass-panel border-l border-cyan-500/20 p-6 overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-cyan-400 font-mono text-sm tracking-widest">SYSTEM CONFIG</h2>
                <p className="text-cyan-700 text-xs mt-0.5">Adjust JARVIS parameters</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={resetSettings}
                  className="p-2 rounded-lg hover:bg-cyan-500/10 text-cyan-600 hover:text-cyan-400 transition-colors"
                  title="Reset to defaults"
                >
                  <FiRefreshCw size={14} />
                </button>
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="p-2 rounded-lg hover:bg-red-500/10 text-cyan-600 hover:text-red-400 transition-colors"
                >
                  <FiX size={14} />
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {/* Hand Detection */}
              <Section title="HAND DETECTION">
                <SliderRow
                  label="Detection Confidence"
                  value={settings.detectionConfidence}
                  min={0.3} max={0.99} step={0.01}
                  displayVal={Math.round(settings.detectionConfidence * 100) + '%'}
                  onChange={(v) => updateSettings({ detectionConfidence: v })}
                />
                <SliderRow
                  label="Tracking Confidence"
                  value={settings.trackingConfidence}
                  min={0.3} max={0.99} step={0.01}
                  displayVal={Math.round(settings.trackingConfidence * 100) + '%'}
                  onChange={(v) => updateSettings({ trackingConfidence: v })}
                />
                <ToggleRow
                  label="Max 2 Hands"
                  checked={settings.maxHands === 2}
                  onChange={(v) => updateSettings({ maxHands: v ? 2 : 1 })}
                />
              </Section>

              {/* Brush */}
              <Section title="BRUSH">
                <SliderRow
                  label="Smoothing Alpha"
                  value={settings.smoothingAlpha}
                  min={0.05} max={1} step={0.05}
                  displayVal={settings.smoothingAlpha.toFixed(2)}
                  onChange={(v) => updateSettings({ smoothingAlpha: v })}
                />
                <SliderRow
                  label="Stroke Opacity"
                  value={settings.strokeOpacity}
                  min={0.1} max={1} step={0.05}
                  displayVal={Math.round(settings.strokeOpacity * 100) + '%'}
                  onChange={(v) => updateSettings({ strokeOpacity: v })}
                />
                <SliderRow
                  label="Glow Intensity"
                  value={settings.glowIntensity}
                  min={0} max={30} step={1}
                  displayVal={settings.glowIntensity + 'px'}
                  onChange={(v) => updateSettings({ glowIntensity: v })}
                />
              </Section>

              {/* Camera */}
              <Section title="CAMERA">
                <div className="space-y-2">
                  <label className="text-[10px] text-cyan-600 font-mono">RESOLUTION</label>
                  <div className="flex gap-2">
                    {(['480p', '720p', '1080p'] as const).map((r) => (
                      <button
                        key={r}
                        id={`resolution-${r}`}
                        onClick={() => updateSettings({ cameraResolution: r })}
                        className={`flex-1 py-1 text-xs font-mono rounded border transition-all ${
                          settings.cameraResolution === r
                            ? 'border-cyan-400 text-cyan-400 bg-cyan-400/10'
                            : 'border-cyan-800 text-cyan-700 hover:border-cyan-600'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <ToggleRow
                  label="Mirror Mode"
                  checked={settings.mirrorMode}
                  onChange={(v) => updateSettings({ mirrorMode: v })}
                />
              </Section>

              {/* Visual */}
              <Section title="VISUAL EFFECTS">
                <ToggleRow label="Show Landmarks" checked={settings.showLandmarks} onChange={(v) => updateSettings({ showLandmarks: v })} />
                <ToggleRow label="Show Skeleton" checked={settings.showSkeleton} onChange={(v) => updateSettings({ showSkeleton: v })} />
                <ToggleRow label="Particle Background" checked={settings.showParticles} onChange={(v) => updateSettings({ showParticles: v })} />
                <ToggleRow label="Scan Lines" checked={settings.showScanLines} onChange={(v) => updateSettings({ showScanLines: v })} />
                <ToggleRow label="Neon Trail" checked={settings.showNeonTrail} onChange={(v) => updateSettings({ showNeonTrail: v })} />
              </Section>

              {/* Bonus Features */}
              <Section title="BONUS FEATURES">
                <ToggleRow label="Shape Recognition" checked={settings.shapeRecognition} onChange={(v) => updateSettings({ shapeRecognition: v })} />
                <ToggleRow label="Auto-Straight Line" checked={settings.autoStraightLine} onChange={(v) => updateSettings({ autoStraightLine: v })} />
                <ToggleRow label="Voice Commands" checked={settings.voiceCommands} onChange={(v) => updateSettings({ voiceCommands: v })} />
                <ToggleRow label="Auto-Save (IndexedDB)" checked={settings.autoSave} onChange={(v) => updateSettings({ autoSave: v })} />
              </Section>

              {/* Keyboard shortcuts reference */}
              <Section title="KEYBOARD SHORTCUTS">
                <div className="space-y-1">
                  {[
                    ['⌘Z / Ctrl+Z', 'Undo'],
                    ['⌘Y / Ctrl+Y', 'Redo'],
                    ['⌘S / Ctrl+S', 'Save PNG'],
                    ['⌘K / Ctrl+K', 'Clear'],
                    ['E', 'Eraser'],
                    ['B', 'Brush'],
                    ['⌘,', 'Settings'],
                    ['Esc', 'Close panels'],
                  ].map(([key, action]) => (
                    <div key={key} className="flex justify-between text-[10px] font-mono">
                      <span className="text-cyan-400 bg-cyan-900/30 px-1.5 py-0.5 rounded">{key}</span>
                      <span className="text-cyan-700">{action}</span>
                    </div>
                  ))}
                </div>
              </Section>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] text-cyan-500 font-mono tracking-widest mb-3 flex items-center gap-2">
        <div className="h-px flex-1 bg-cyan-800/50" />
        {title}
        <div className="h-px flex-1 bg-cyan-800/50" />
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function SliderRow({
  label, value, min, max, step, displayVal, onChange,
}: {
  label: string; value: number; min: number; max: number;
  step: number; displayVal: string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-[10px] text-cyan-600 font-mono">{label}</span>
        <span className="text-[10px] text-cyan-300 font-mono">{displayVal}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-cyan-400 h-1"
      />
    </div>
  );
}

function ToggleRow({
  label, checked, onChange,
}: {
  label: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-cyan-600 font-mono">{label}</span>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-5 rounded-full transition-all ${
          checked ? 'bg-cyan-500/40' : 'bg-cyan-900/40'
        } border ${checked ? 'border-cyan-400' : 'border-cyan-800'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full transition-transform ${
            checked ? 'translate-x-5 bg-cyan-400 shadow-[0_0_6px_#00d4ff]' : 'bg-cyan-700'
          }`}
        />
      </button>
    </div>
  );
}
