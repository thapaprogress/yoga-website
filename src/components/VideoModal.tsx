import React, { useRef, useState, useEffect } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, Sparkles } from 'lucide-react';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const VIDEO_SRC = 'https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/meditating_video_1.mp4';

export const VideoModal: React.FC<VideoModalProps> = ({ isOpen, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [selectedBreathTempo, setSelectedBreathTempo] = useState<'4-7-8 Relax' | 'Box 4-4-4' | 'Free Flow'>('4-7-8 Relax');

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const v = videoRef.current;
      if (v) {
        v.currentTime = 0;
        v.play().catch(() => {});
        setIsPlaying(true);
      }
    } else {
      document.body.style.overflow = 'auto';
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
    if (!duration && videoRef.current.duration) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const formatTime = (timeInSec: number) => {
    const min = Math.floor(timeInSec / 60);
    const sec = Math.floor(timeInSec % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <div 
      id="video-preview-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-10 bg-black/85 backdrop-blur-xl animate-fadeIn"
      onClick={onClose}
    >
      <div 
        id="video-preview-modal-content"
        className="relative w-full max-w-5xl bg-[#1A241C] border border-[#2C392D]/40 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#162017]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#39493A]/30 flex items-center justify-center text-[#889F8A]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-xl text-[#FAF8F5] tracking-wide">
                Morning Solitude by the Alpine Lake
              </h3>
              <p className="text-xs text-[#889F8A] font-sans">
                Ultra-HD Cinematic Meditation Experience • 432Hz Ambient Resonance
              </p>
            </div>
          </div>

          <button
            id="close-video-modal-btn"
            onClick={onClose}
            className="p-2 rounded-full text-[#889F8A] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close video preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player Container */}
        <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden group">
          <video
            ref={videoRef}
            src={VIDEO_SRC}
            playsInline
            loop
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={() => {
              if (videoRef.current) setDuration(videoRef.current.duration);
            }}
            className="w-full h-full object-cover"
          />

          {/* Central Play/Pause Hover Overlay */}
          <button
            onClick={togglePlay}
            className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-[#202920]/70 hover:bg-[#2C392D] text-white flex items-center justify-center transition-all duration-300 transform group-hover:scale-105 backdrop-blur-xs opacity-0 group-hover:opacity-100 border border-white/20"
            aria-label={isPlaying ? "Pause meditation video" : "Play meditation video"}
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-white ml-0.5" />}
          </button>

          {/* Bottom Player Controls Bar */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col gap-2">
            {/* Progress Slider */}
            <input
              type="range"
              min="0"
              max={duration || 100}
              step="0.1"
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#889F8A]"
            />

            <div className="flex items-center justify-between text-xs text-stone-300">
              <div className="flex items-center gap-3">
                <button
                  onClick={togglePlay}
                  className="p-1 hover:text-white transition-colors"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                </button>

                <button
                  onClick={toggleMute}
                  className="p-1 hover:text-white transition-colors"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <span className="font-mono">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              {/* Guided Breath Tempo Pill */}
              <div className="hidden sm:flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-[11px]">
                <span className="text-[#889F8A]">Technique:</span>
                <span className="text-white font-medium">{selectedBreathTempo}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Meditation Practice Footer */}
        <div className="p-4 sm:p-5 bg-[#162017] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="text-xs font-serif text-[#FAF8F5] text-sm">
              "When the mind is silent like still water, clarity reflects automatically."
            </p>
            <p className="text-[11px] text-[#889F8A] mt-0.5">
              Practice 10 minutes every sunrise for enhanced neural neuroplasticity & emotional resilience.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(['4-7-8 Relax', 'Box 4-4-4', 'Free Flow'] as const).map((tempo) => (
              <button
                key={tempo}
                onClick={() => setSelectedBreathTempo(tempo)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  selectedBreathTempo === tempo
                    ? 'bg-[#39493A] text-white border border-[#889F8A]/40'
                    : 'bg-white/5 text-stone-400 hover:text-white'
                }`}
              >
                {tempo}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
