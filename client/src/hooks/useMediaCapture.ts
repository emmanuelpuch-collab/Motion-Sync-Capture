import { useState, useEffect, useRef, useCallback } from 'react';

interface FrameEvent {
  id: string;
  timestamp: number;
  type: 'image' | 'audio_chunk';
}

interface CaptureState {
  isRecording: boolean;
  baseRate: number; // Hz (1 to 60)
  adaptiveMode: boolean;
  currentRate: number; // Actual current rate (affected by motion)
  motionLevel: number; // 0.0 to 1.0
  elapsedTime: number;
  events: FrameEvent[];
}

export function useMediaCapture() {
  const [state, setState] = useState<CaptureState>({
    isRecording: false,
    baseRate: 5,
    adaptiveMode: false,
    currentRate: 5,
    motionLevel: 0,
    elapsedTime: 0,
    events: [],
  });

  const timerRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  // Simulated motion data for adaptive mode when actual device motion isn't available
  useEffect(() => {
    if (!state.isRecording || !state.adaptiveMode) return;

    let motionInterval = setInterval(() => {
      // Simulate random motion spikes
      const simulatedMotion = Math.max(0, Math.min(1, Math.random() * 1.5 - 0.2));
      
      setState(prev => {
        const newRate = Math.min(60, Math.max(1, prev.baseRate + (simulatedMotion * 30)));
        return {
          ...prev,
          motionLevel: simulatedMotion,
          currentRate: newRate
        };
      });
    }, 500);

    return () => clearInterval(motionInterval);
  }, [state.isRecording, state.adaptiveMode, state.baseRate]);

  // Main capture loop
  useEffect(() => {
    if (!state.isRecording) {
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
      return;
    }

    const tick = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      
      setState(prev => {
        const newState = { ...prev, elapsedTime: elapsed };
        
        // Audio is "continuous", we simulate chunking every 500ms
        const audioChunkInterval = 500;
        const lastAudioTime = prev.events.filter(e => e.type === 'audio_chunk').pop()?.timestamp || 0;
        
        // Calculate frame interval based on current rate
        const frameInterval = 1000 / prev.currentRate;
        const timeSinceLastFrame = timestamp - lastFrameTimeRef.current;

        const newEvents = [...prev.events];
        let changed = false;

        if (timeSinceLastFrame >= frameInterval) {
          newEvents.push({
            id: `img-${Date.now()}`,
            timestamp: elapsed,
            type: 'image'
          });
          lastFrameTimeRef.current = timestamp;
          changed = true;
        }

        if (elapsed - lastAudioTime >= audioChunkInterval) {
          newEvents.push({
            id: `aud-${Date.now()}`,
            timestamp: elapsed,
            type: 'audio_chunk'
          });
          changed = true;
        }

        if (changed) {
          // Keep only last 10 seconds of events in memory for the timeline
          newState.events = newEvents.filter(e => e.timestamp > elapsed - 10000);
        }

        return newState;
      });

      timerRef.current = requestAnimationFrame(tick);
    };

    timerRef.current = requestAnimationFrame(tick);

    return () => {
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
    };
  }, [state.isRecording]);

  const toggleRecording = useCallback(() => {
    setState(prev => {
      if (!prev.isRecording) {
        startTimeRef.current = performance.now();
        lastFrameTimeRef.current = performance.now();
        return { ...prev, isRecording: true, events: [], elapsedTime: 0 };
      }
      return { ...prev, isRecording: false, currentRate: prev.baseRate, motionLevel: 0 };
    });
  }, []);

  const setBaseRate = useCallback((rate: number) => {
    setState(prev => ({ ...prev, baseRate: rate, currentRate: prev.adaptiveMode ? prev.currentRate : rate }));
  }, []);

  const toggleAdaptiveMode = useCallback(() => {
    setState(prev => ({ 
      ...prev, 
      adaptiveMode: !prev.adaptiveMode,
      currentRate: !prev.adaptiveMode ? prev.currentRate : prev.baseRate,
      motionLevel: 0
    }));
  }, []);

  return {
    ...state,
    toggleRecording,
    setBaseRate,
    toggleAdaptiveMode,
  };
}
