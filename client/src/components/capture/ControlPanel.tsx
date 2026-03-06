import React from 'react';
import { Play, Square, Activity, Settings2 } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ControlPanelProps {
  isRecording: boolean;
  baseRate: number;
  currentRate: number;
  adaptiveMode: boolean;
  motionLevel: number;
  onToggleRecording: () => void;
  onRateChange: (rate: number) => void;
  onToggleAdaptive: () => void;
}

export function ControlPanel({
  isRecording,
  baseRate,
  currentRate,
  adaptiveMode,
  motionLevel,
  onToggleRecording,
  onRateChange,
  onToggleAdaptive
}: ControlPanelProps) {
  
  return (
    <div className="bg-card border-t border-border/50 p-6 rounded-t-[2.5rem] shadow-[0_-20px_40px_-15px_rgba(0,0,0,0.5)]">
      <div className="flex justify-between items-end mb-8">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Capture</h2>
          <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
            <span className={cn("w-2 h-2 rounded-full", isRecording ? "bg-red-500 animate-pulse" : "bg-muted")} />
            {isRecording ? "RECORDING" : "STANDBY"}
          </div>
        </div>

        <button 
          onClick={onToggleRecording}
          className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl",
            isRecording 
              ? "bg-secondary border-2 border-red-500/50 hover:bg-secondary/80" 
              : "bg-red-500 hover:bg-red-600 hover:scale-105"
          )}
        >
          {isRecording ? (
            <Square className="w-6 h-6 text-red-500 fill-red-500" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-white" />
          )}
        </button>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-muted-foreground" />
              Base Frame Rate
            </Label>
            <span className="font-mono text-sm bg-secondary px-2 py-1 rounded-md">
              {baseRate} Hz
            </span>
          </div>
          <Slider 
            value={[baseRate]} 
            onValueChange={(v) => onRateChange(v[0])} 
            max={60} 
            min={1} 
            step={1}
            disabled={isRecording && adaptiveMode}
            className={cn("py-2", (isRecording && adaptiveMode) && "opacity-50")}
          />
        </div>

        <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-2xl border border-border/50">
          <div className="space-y-1">
            <Label className="flex items-center gap-2 font-medium cursor-pointer" htmlFor="adaptive-mode">
              <Activity className={cn("w-4 h-4", adaptiveMode ? "text-primary" : "text-muted-foreground")} />
              Motion Adaptive Mode
            </Label>
            <p className="text-xs text-muted-foreground max-w-[200px]">
              Automatically adjust capture rate based on device movement.
            </p>
          </div>
          <Switch 
            id="adaptive-mode"
            checked={adaptiveMode}
            onCheckedChange={onToggleAdaptive}
          />
        </div>

        {adaptiveMode && isRecording && (
          <div className="pt-2 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-muted-foreground">Current Rate</span>
              <span className="font-mono text-primary">{Math.round(currentRate)} Hz</span>
            </div>
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300 ease-out"
                style={{ width: `${(currentRate / 60) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
