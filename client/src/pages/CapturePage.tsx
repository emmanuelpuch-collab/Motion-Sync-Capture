import React from 'react';
import { CameraView } from '@/components/capture/CameraView';
import { ControlPanel } from '@/components/capture/ControlPanel';
import { TimelineView } from '@/components/capture/TimelineView';
import { useMediaCapture } from '@/hooks/useMediaCapture';

export default function CapturePage() {
  const {
    isRecording,
    baseRate,
    currentRate,
    adaptiveMode,
    motionLevel,
    elapsedTime,
    events,
    toggleRecording,
    setBaseRate,
    toggleAdaptiveMode
  } = useMediaCapture();

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto relative overflow-hidden font-sans">
      
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 pt-12 pb-4 px-6 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <div className="flex justify-between items-center">
          <h1 className="text-white/90 font-bold tracking-tight text-lg drop-shadow-md">MCAT<span className="text-primary font-mono ml-1 text-sm font-normal">SYNC</span></h1>
          
          {isRecording && (
            <div className="font-mono text-white text-sm bg-black/50 px-3 py-1 rounded-full backdrop-blur-md border border-white/10">
              {(elapsedTime / 1000).toFixed(1)}s
            </div>
          )}
        </div>
      </header>

      {/* Main Camera View */}
      <main className="flex-1 relative p-4 pt-24 pb-32 flex flex-col gap-4">
        <div className="flex-1 relative">
          <CameraView />
        </div>
        
        {/* Synchronized Timeline */}
        <div className="h-36">
          <TimelineView 
            events={events} 
            elapsedTime={elapsedTime} 
            isRecording={isRecording} 
          />
        </div>
      </main>

      {/* Control Panel Overlay */}
      <div className="absolute bottom-0 left-0 right-0 z-20">
        <ControlPanel 
          isRecording={isRecording}
          baseRate={baseRate}
          currentRate={currentRate}
          adaptiveMode={adaptiveMode}
          motionLevel={motionLevel}
          onToggleRecording={toggleRecording}
          onRateChange={setBaseRate}
          onToggleAdaptive={toggleAdaptiveMode}
        />
      </div>
    </div>
  );
}
