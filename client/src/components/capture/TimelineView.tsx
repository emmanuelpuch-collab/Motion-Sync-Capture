import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Mic, Image as ImageIcon } from 'lucide-react';

interface TimelineEvent {
  id: string;
  timestamp: number;
  type: 'image' | 'audio_chunk';
}

interface TimelineViewProps {
  events: TimelineEvent[];
  elapsedTime: number;
  isRecording: boolean;
}

export function TimelineView({ events, elapsedTime, isRecording }: TimelineViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // The timeline shows the last 5 seconds of data
  const windowMs = 5000;
  
  // Calculate relative position (0 to 100%) for an event within the visible window
  const getPosition = (timestamp: number) => {
    const startWindow = Math.max(0, elapsedTime - windowMs);
    const relativeTime = timestamp - startWindow;
    return (relativeTime / windowMs) * 100;
  };

  const visibleEvents = events.filter(e => e.timestamp >= Math.max(0, elapsedTime - windowMs));

  return (
    <div className="w-full h-32 bg-secondary/30 rounded-xl border border-border relative overflow-hidden backdrop-blur-sm shadow-inner flex flex-col justify-between p-2">
      
      {/* Background Grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none" />

      {/* Current Time Indicator */}
      <div className="absolute top-0 bottom-0 right-4 w-px bg-red-500/80 z-10 shadow-[0_0_8px_rgba(239,68,68,0.8)]">
        <div className="absolute top-0 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-red-500" />
      </div>

      {/* Audio Track */}
      <div className="relative h-10 w-full mb-1 flex items-center bg-black/20 rounded-md border border-white/5">
        <div className="absolute left-2 text-[10px] text-muted-foreground/50 font-mono tracking-widest flex items-center gap-1">
          <Mic className="w-3 h-3" /> AUDIO
        </div>
        <div className="relative w-full h-full mr-4 ml-16 overflow-hidden">
           {visibleEvents.filter(e => e.type === 'audio_chunk').map(event => (
              <div
                key={event.id}
                className="absolute top-1/2 -translate-y-1/2 h-6 bg-blue-500/30 border border-blue-500/50 rounded-sm transition-transform duration-75"
                style={{ 
                  left: `${getPosition(event.timestamp)}%`,
                  width: '4px' // Representing a chunk
                }}
              />
           ))}
           {/* Simulate continuous audio wave if recording */}
           {isRecording && (
              <div 
                className="absolute top-1/2 -translate-y-1/2 h-[2px] bg-blue-500/40 w-full" 
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'
                }}
              />
           )}
        </div>
      </div>

      {/* Video Track */}
      <div className="relative h-10 w-full flex items-center bg-black/20 rounded-md border border-white/5">
        <div className="absolute left-2 text-[10px] text-muted-foreground/50 font-mono tracking-widest flex items-center gap-1">
          <ImageIcon className="w-3 h-3" /> VIDEO
        </div>
        <div className="relative w-full h-full mr-4 ml-16 overflow-hidden">
           {visibleEvents.filter(e => e.type === 'image').map(event => (
              <div
                key={event.id}
                className="absolute top-1/2 -translate-y-1/2 w-1.5 h-6 bg-amber-500/80 rounded-[1px] transition-transform duration-75 shadow-[0_0_4px_rgba(245,158,11,0.5)]"
                style={{ left: `${getPosition(event.timestamp)}%` }}
              />
           ))}
        </div>
      </div>

      {/* Time axis */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-border" />
    </div>
  );
}
