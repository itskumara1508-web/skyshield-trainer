import React from 'react';
import { Play, Pause, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

export function TimelineScrubber({
  currentTime = 0,
  maxDuration = 60,
  isPlaying = false,
  playbackSpeed = 1,
  onSpeedChange = () => {},
  onTogglePlay = () => {},
  onSeek = () => {},
  events = [],
}) {
  const pct = maxDuration > 0 ? Math.min(100, (currentTime / maxDuration) * 100) : 0;

  const sortedEvents = [...events].sort((a, b) => a.time - b.time);

  const handleJumpPrev = () => {
    const prev = [...sortedEvents].reverse().find((ev) => ev.time < currentTime - 0.3);
    onSeek(prev ? prev.time : 0);
  };

  const handleJumpNext = () => {
    const next = sortedEvents.find((ev) => ev.time > currentTime + 0.3);
    onSeek(next ? next.time : maxDuration);
  };

  return (
    <div className="pt-4 border-t border-white/[0.08] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onSeek(0)}
            className="w-8 h-8 rounded-xl bg-white/[0.045] hover:bg-white/[0.1] border border-white/[0.08] text-[#9BA1AC] hover:text-white flex items-center justify-center cursor-pointer"
            title="Rewind to start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleJumpPrev}
            className="w-8 h-8 rounded-xl bg-white/[0.045] hover:bg-white/[0.1] border border-white/[0.08] text-[#9BA1AC] hover:text-white flex items-center justify-center cursor-pointer"
            title="Previous event"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onTogglePlay}
            className="h-8 px-3.5 rounded-xl ops-lime-btn text-xs flex items-center gap-1.5 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            onClick={handleJumpNext}
            className="w-8 h-8 rounded-xl bg-white/[0.045] hover:bg-white/[0.1] border border-white/[0.08] text-[#9BA1AC] hover:text-white flex items-center justify-center cursor-pointer"
            title="Next event"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          {/* Playback Speed Pills */}
          <div className="hidden sm:flex items-center gap-0.5 ml-2 p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.07] font-mono text-[10px]">
            {[0.5, 1, 2, 4].map((spd) => (
              <button
                key={spd}
                onClick={() => onSpeedChange(spd)}
                className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                  playbackSpeed === spd
                    ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold'
                    : 'text-[#8C919B] hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
          <span className="text-[#6D727D]">TIME</span>
          <span className="text-[#C6F135] font-semibold">T+{currentTime.toFixed(1)}s</span>
          <span className="text-[#5D626D]">/ {maxDuration}s</span>
        </div>
      </div>

      {/* Slider + Progress Bar */}
      <div className="relative">
        <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden mb-1">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8CB819] to-[#C6F135] transition-all duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>
        <input
          type="range"
          min="0"
          max={maxDuration}
          step="0.1"
          value={currentTime}
          onChange={(e) => onSeek(parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-3 opacity-0 cursor-pointer"
        />

        {/* Event Marker Dots */}
        <div className="relative w-full h-4 mt-1.5">
          {sortedEvents.map((ev, i) => {
            const leftPct = Math.min(100, Math.max(0, (ev.time / (maxDuration || 1)) * 100));
            const dotColor =
              ev.event?.includes('NEUTRALIZED') || ev.event?.includes('KINETIC')
                ? 'bg-[#E5484D]'
                : ev.event?.includes('DETECTED')
                ? 'bg-[#56B4E9]'
                : 'bg-[#F5A623]';
            return (
              <div
                key={i}
                className="absolute top-0 -translate-x-1/2 flex flex-col items-center group cursor-pointer"
                style={{ left: `${leftPct}%` }}
                onClick={() => onSeek(ev.time)}
              >
                <div className={`w-2 h-2 rounded-full ring-2 ring-[#14161A] ${dotColor}`} />
                <div className="hidden group-hover:block absolute bottom-4 px-2 py-1 rounded-lg ops-glass-strong text-[9px] font-mono text-white whitespace-nowrap z-30 shadow-xl">
                  T+{ev.time}s · {ev.event?.replace(/_/g, ' ')}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
