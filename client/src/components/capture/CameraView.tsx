import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff } from 'lucide-react';

export function CameraView() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    async function setupCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' },
          audio: false 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasPermission(true);
      } catch (err) {
        console.error("Error accessing camera:", err);
        setHasPermission(false);
      }
    }

    setupCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-black rounded-2xl overflow-hidden shadow-2xl border border-border/50">
      {hasPermission === false ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground bg-secondary/20">
          <CameraOff className="w-12 h-12 mb-4 opacity-50" />
          <p className="text-sm font-medium">Camera access denied</p>
          <p className="text-xs opacity-70 mt-1">Check your browser permissions</p>
        </div>
      ) : (
        <video 
          ref={videoRef}
          autoPlay 
          playsInline 
          muted 
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
      
      {/* Viewfinder Overlay */}
      <div className="absolute inset-0 pointer-events-none border-2 border-white/10 m-4 rounded-xl">
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-white/40 -translate-x-0.5 -translate-y-0.5" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-white/40 translate-x-0.5 -translate-y-0.5" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-white/40 -translate-x-0.5 translate-y-0.5" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-white/40 translate-x-0.5 translate-y-0.5" />
        
        {/* Center Crosshair */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4">
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/30" />
          <div className="absolute top-0 left-1/2 w-[1px] h-full bg-white/30" />
        </div>
      </div>
    </div>
  );
}
