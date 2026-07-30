'use client';
// ============================================================
// hooks/useVoiceCommands.ts — Web Speech API voice control
// ============================================================
import { useEffect, useRef } from 'react';
import { useCanvasStore } from '@/store/canvasStore';
import { saveCanvasPNG } from '@/lib/canvasUtils';

// Minimal Speech API interfaces (not included in standard TS lib)
interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onresult: ((ev: any) => void) | null;
  start(): void;
  stop(): void;
}
interface ISpeechRecognitionCtor { new (): ISpeechRecognition; }

export function useVoiceCommands(
  enabled: boolean,
  canvasRef: React.RefObject<HTMLCanvasElement | null>
) {
  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const { undo, redo, clearCanvas } = useCanvasStore();

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const W = window as unknown as {
      SpeechRecognition?: ISpeechRecognitionCtor;
      webkitSpeechRecognition?: ISpeechRecognitionCtor;
    };
    const SR = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognitionRef.current = recognition;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results as ArrayLike<{ 0: { transcript: string } }>)
        .map((r) => r[0].transcript.toLowerCase().trim())
        .join(' ');

      if (transcript.includes('undo')) undo();
      else if (transcript.includes('redo')) redo();
      else if (transcript.includes('clear') || transcript.includes('erase all')) clearCanvas();
      else if (transcript.includes('save')) {
        if (canvasRef.current) saveCanvasPNG(canvasRef.current);
      }
    };

    recognition.start();
    return () => recognition.stop();
  }, [enabled, undo, redo, clearCanvas, canvasRef]);
}
