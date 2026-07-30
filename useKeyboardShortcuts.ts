'use client';
// ============================================================
// hooks/useKeyboardShortcuts.ts — Global keyboard bindings
// ============================================================
import { useEffect } from 'react';
import { useCanvasStore } from '@/store/canvasStore';
import { useUiStore } from '@/store/uiStore';
import { saveCanvasPNG } from '@/lib/canvasUtils';

export function useKeyboardShortcuts(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const { undo, redo, clearCanvas, setTool } = useCanvasStore();
  const { setSettingsOpen, isSettingsOpen } = useUiStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey;

      if (ctrl && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if (ctrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
      if (ctrl && e.key === 's') { e.preventDefault(); if (canvasRef.current) saveCanvasPNG(canvasRef.current); }
      if (ctrl && e.key === 'k') { e.preventDefault(); clearCanvas(); }
      if (e.key === 'e') setTool('eraser');
      if (e.key === 'b') setTool('brush');
      if (e.key === 'Escape') setSettingsOpen(false);
      if (ctrl && e.key === ',') { e.preventDefault(); setSettingsOpen(!isSettingsOpen); }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, clearCanvas, setTool, setSettingsOpen, isSettingsOpen, canvasRef]);
}
