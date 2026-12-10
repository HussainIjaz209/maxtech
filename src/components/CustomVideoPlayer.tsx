'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  RotateCcw, 
  RotateCw, 
  Settings, 
  GraduationCap
} from 'lucide-react';

interface CustomVideoPlayerProps {
  videoUrl?: string | null;
  title: string;
  studentAdmissionNo?: string;
  studentName?: string;
  durationMins?: number;
}

export default function CustomVideoPlayer({
  videoUrl,
  title,
  studentAdmissionNo,
  studentName,
  durationMins = 30
}: CustomVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(durationMins * 60);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [resolution, setResolution] = useState('720p HD');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  // Extract YouTube ID if unlisted YouTube link or 11-char ID is provided
  const extractYouTubeId = (url?: string | null): string | null => {
    if (!url) return null;
    const trimmed = url.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
  };

  const youtubeId = extractYouTubeId(videoUrl);

  const getDirectVideoSource = (url?: string | null) => {
    if (!url) return '/videos/python-class-01.mp4';
    if (url.startsWith('/videos/') || url.startsWith('http') || url.endsWith('.mp4') || url.endsWith('.webm')) {
      return url;
    }
    return '/videos/python-class-01.mp4';
  };

  const directSrc = getDirectVideoSource(videoUrl);

  // Toggle Play / Pause
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.error('Playback error:', err);
      });
    }
  };

  // Time update
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.duration && !isNaN(videoRef.current.duration)) {
        setDuration(videoRef.current.duration);
      }
    }
  };

  // Seek bar
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = parseFloat(e.target.value);
    setCurrentTime(target);
    if (videoRef.current) {
      videoRef.current.currentTime = target;
    }
  };

  // Skip 10 seconds
  const skip = (secs: number) => {
    if (!videoRef.current) return;
    const nextTime = Math.min(Math.max(videoRef.current.currentTime + secs, 0), duration);
    videoRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  // Volume change
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    const muted = val === 0;
    setIsMuted(muted);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = muted;
    }
  };

  // Mute toggle
  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    videoRef.current.muted = nextMute;
    setIsMuted(nextMute);
    if (nextMute) {
      setVolume(0);
    } else {
      setVolume(1);
      videoRef.current.volume = 1;
    }
  };

  // Speed change
  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSettingsMenu(false);
  };

  // Resolution change
  const handleResolutionChange = (res: string) => {
    setResolution(res);
    setShowSettingsMenu(false);
  };

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(console.error);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(console.error);
      setIsFullscreen(false);
    }
  };

  // Format mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Auto-hide controls
  let hideTimer: NodeJS.Timeout;
  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3500);
  };

  if (youtubeId) {
    return (
      <div
        onContextMenu={(e) => e.preventDefault()}
        className="relative aspect-video bg-black text-white rounded-2xl overflow-hidden select-none border border-slate-800 shadow-2xl"
      >
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
        <div className="absolute top-3 right-3 z-20 pointer-events-none opacity-60 bg-black/75 backdrop-blur px-2.5 py-1 rounded-md border border-white/10 text-[10px] font-mono text-emerald-400 flex items-center gap-1.5 shadow">
          <GraduationCap className="w-3 h-3 text-emerald-400" />
          <span>{studentName ? `${studentName} • ` : ''}{studentAdmissionNo || 'MAX TECH LMS'}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      onContextMenu={(e) => e.preventDefault()} // Disable right click
      className="relative aspect-video bg-black text-white rounded-2xl overflow-hidden select-none group border border-slate-800 shadow-2xl flex items-center justify-center"
    >
      {/* 100% Self-Hosted Native HTML5 Video Element */}
      <video
        ref={videoRef}
        src={directSrc}
        playsInline
        preload="metadata"
        controlsList="nodownload nofullscreen"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleTimeUpdate}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onClick={togglePlay}
        className="w-full h-full object-contain cursor-pointer"
      />

      {/* Floating Institute Anti-Piracy Watermark */}
      <div className="absolute top-3 right-3 z-20 pointer-events-none opacity-40 hover:opacity-80 transition-opacity bg-black/70 backdrop-blur px-2.5 py-1 rounded-md border border-white/10 text-[10px] font-mono text-emerald-400 flex items-center gap-1.5 shadow">
        <GraduationCap className="w-3 h-3 text-emerald-400" />
        <span>MAX TECH LMS • {studentAdmissionNo || 'STUDENT'}</span>
      </div>

      {/* Center Big Play/Pause Button on Pause */}
      {!isPlaying && (
        <button
          onClick={togglePlay}
          className="absolute z-20 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-600/90 hover:bg-emerald-500 text-white flex items-center justify-center shadow-2xl backdrop-blur transform hover:scale-110 active:scale-95 transition-all pointer-events-auto"
        >
          <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-current ml-1" />
        </button>
      )}

      {/* Top Header Overlay */}
      <div className={`absolute top-0 inset-x-0 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent z-20 transition-opacity duration-300 pointer-events-none ${
        showControls ? 'opacity-100' : 'opacity-0'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
              Max Tech Computer Institute • Protected Class Content
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white truncate max-w-xl">
              {title}
            </h3>
          </div>
          <span className="text-[10px] font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded">
            {resolution}
          </span>
        </div>
      </div>

      {/* Bottom Custom Control Bar */}
      <div className={`absolute bottom-0 inset-x-0 p-3 sm:p-4 bg-gradient-to-t from-black/95 via-black/85 to-transparent z-20 transition-opacity duration-300 space-y-2 pointer-events-auto ${
        showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}>
        
        {/* Progress Seek Bar */}
        <div className="relative flex items-center">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:h-2 transition-all"
          />
        </div>

        {/* Action Controls Row */}
        <div className="flex items-center justify-between text-xs pt-1">
          {/* Left Controls: Play, Skip, Volume, Time */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-white"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
            </button>

            {/* Skip -10s */}
            <button
              onClick={() => skip(-10)}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-slate-300 hover:text-white"
              title="Rewind 10 seconds"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Skip +10s */}
            <button
              onClick={() => skip(10)}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-slate-300 hover:text-white"
              title="Forward 10 seconds"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            {/* Volume & Mute */}
            <div className="flex items-center space-x-1.5">
              <button
                onClick={toggleMute}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-white"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-14 sm:w-20 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            {/* Time Display */}
            <div className="text-[11px] font-mono text-slate-300 pl-1">
              <span>{formatTime(currentTime)}</span>
              <span className="text-slate-500"> / </span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right Controls: Quality, Speed, Fullscreen */}
          <div className="flex items-center space-x-2 sm:space-x-3 relative">
            
            {/* Speed Toggle Pills */}
            <div className="hidden sm:flex items-center space-x-1 bg-slate-900/80 border border-slate-700 p-0.5 rounded-lg text-[10px]">
              {[0.75, 1, 1.25, 1.5, 2].map(speed => (
                <button
                  key={speed}
                  onClick={() => handleSpeedChange(speed)}
                  className={`px-1.5 py-0.5 rounded font-mono ${
                    playbackSpeed === speed ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>

            {/* Settings Menu Button (Resolution / Bandwidth) */}
            <div className="relative">
              <button
                onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-slate-300 hover:text-white flex items-center gap-1"
                title="Quality & Speed Settings"
              >
                <Settings className="w-4 h-4" />
                <span className="text-[10px] font-mono hidden sm:inline">{resolution}</span>
              </button>

              {/* Popup Settings Menu */}
              {showSettingsMenu && (
                <div className="absolute right-0 bottom-9 bg-slate-900 border border-slate-700 rounded-xl p-2.5 shadow-2xl w-44 z-30 text-xs space-y-2 backdrop-blur">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Bandwidth / Quality
                    </div>
                    <div className="space-y-1">
                      {[
                        { label: '360p (Data Saver)', val: '360p' },
                        { label: '480p (Standard)', val: '480p' },
                        { label: '720p (HD)', val: '720p HD' }
                      ].map(item => (
                        <button
                          key={item.val}
                          onClick={() => handleResolutionChange(item.val)}
                          className={`w-full text-left px-2 py-1 rounded text-[11px] flex items-center justify-between ${
                            resolution === item.val ? 'bg-emerald-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <span>{item.label}</span>
                          {resolution === item.val && <span>✓</span>}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-1.5 sm:hidden">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Playback Speed
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-[10px]">
                      {[0.75, 1, 1.25, 1.5, 2].map(speed => (
                        <button
                          key={speed}
                          onClick={() => handleSpeedChange(speed)}
                          className={`p-1 rounded text-center font-mono ${
                            playbackSpeed === speed ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {speed}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-white"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
