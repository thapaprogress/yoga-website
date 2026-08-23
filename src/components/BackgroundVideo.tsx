import React, { useEffect, useRef, useState } from 'react';

const VIDEO_SRC = 'https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/meditating_video_1.mp4';
const CROSSFADE_DURATION_MS = 1200; // 1.2s crossfade
const FADE_TRIGGER_OFFSET = 1.3; // Trigger 1.3s before video finishes

export const BackgroundVideo: React.FC = () => {
  const video1Ref = useRef<HTMLVideoElement | null>(null);
  const video2Ref = useRef<HTMLVideoElement | null>(null);
  
  // 1 means video 1 is visible, 2 means video 2 is visible
  const [activeVideo, setActiveVideo] = useState<1 | 2>(1);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [videoLoaded, setVideoLoaded] = useState<boolean>(false);

  // Initialize and play first video
  useEffect(() => {
    const v1 = video1Ref.current;
    const v2 = video2Ref.current;

    if (v1) {
      v1.muted = true;
      v1.defaultMuted = true;
      v1.playsInline = true;
      v1.play().catch(() => {
        // Autoplay policy fallback
      });
    }

    if (v2) {
      v2.muted = true;
      v2.defaultMuted = true;
      v2.playsInline = true;
    }
  }, []);

  // Monitor timeupdate on active video to trigger seamless 1.2s crossfade
  const handleTimeUpdate = (videoNum: 1 | 2) => {
    if (isTransitioning) return;
    if (activeVideo !== videoNum) return;

    const currentVid = videoNum === 1 ? video1Ref.current : video2Ref.current;
    const nextVid = videoNum === 1 ? video2Ref.current : video1Ref.current;

    if (!currentVid || !nextVid || !currentVid.duration || isNaN(currentVid.duration)) return;

    const timeLeft = currentVid.duration - currentVid.currentTime;

    // When approaching end, trigger crossfade
    if (timeLeft <= FADE_TRIGGER_OFFSET && timeLeft > 0.05) {
      setIsTransitioning(true);
      
      // Prime and play the incoming video from start
      nextVid.currentTime = 0;
      const playPromise = nextVid.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            // Swap active video opacity
            const nextActive = videoNum === 1 ? 2 : 1;
            setActiveVideo(nextActive);

            // After crossfade finishes, pause the outgoing video
            setTimeout(() => {
              try {
                currentVid.pause();
                currentVid.currentTime = 0;
              } catch {
                // ignore
              }
              setIsTransitioning(false);
            }, CROSSFADE_DURATION_MS);
          })
          .catch(() => {
            setIsTransitioning(false);
          });
      }
    }
  };

  const handleVideoEnded = (videoNum: 1 | 2) => {
    // Failsafe in case timeupdate didn't fire in time
    if (activeVideo === videoNum) {
      const nextVid = videoNum === 1 ? video2Ref.current : video1Ref.current;
      if (nextVid) {
        nextVid.currentTime = 0;
        nextVid.play().catch(() => {});
        setActiveVideo(videoNum === 1 ? 2 : 1);
      }
    }
  };

  return (
    <div 
      id="hero-background-video-layer"
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0 select-none bg-[#1d261e]"
    >
      {/* Fallback ambient color shimmer until stream activates */}
      <div 
        className={`absolute inset-0 bg-gradient-to-b from-[#405443] via-[#2c3d30] to-[#1a241c] transition-opacity duration-1000 ${
          videoLoaded ? 'opacity-0' : 'opacity-100'
        }`} 
      />

      {/* Video Stream 1 */}
      <video
        id="bgVideo1"
        ref={video1Ref}
        src={VIDEO_SRC}
        muted
        playsInline
        autoPlay
        preload="auto"
        onLoadedData={() => setVideoLoaded(true)}
        onTimeUpdate={() => handleTimeUpdate(1)}
        onEnded={() => handleVideoEnded(1)}
        className={`absolute inset-0 w-full h-full object-cover object-center brightness-115 contrast-105 transition-opacity duration-[1200ms] ease-in-out ${
          activeVideo === 1 ? 'opacity-100 z-10' : 'opacity-0 z-0'
        }`}
      />

      {/* Video Stream 2 (Stacked for seamless crossfade) */}
      <video
        id="bgVideo2"
        ref={video2Ref}
        src={VIDEO_SRC}
        muted
        playsInline
        preload="auto"
        onLoadedData={() => setVideoLoaded(true)}
        onTimeUpdate={() => handleTimeUpdate(2)}
        onEnded={() => handleVideoEnded(2)}
        className={`absolute inset-0 w-full h-full object-cover object-center brightness-115 contrast-105 transition-opacity duration-[1200ms] ease-in-out ${
          activeVideo === 2 ? 'opacity-100 z-10' : 'opacity-0 z-0'
        }`}
      />

      {/* 0 heavy overlays as per requirement for maximum visual luminosity and vibrancy */}
      {/* Ultra-subtle edge vignette only for header & button contrast */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10 pointer-events-none z-10" />
    </div>
  );
};
