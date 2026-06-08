import { useEffect, useRef, useState } from "react";

type SeamlessVideoBackdropProps = {
  src: string;
  className?: string;
  videoClassName?: string;
  style?: React.CSSProperties;
};

const FADE_SECONDS = 0.5;

const SeamlessVideoBackdrop = ({
  src,
  className = "",
  videoClassName = "",
  style,
}: SeamlessVideoBackdropProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const updateOpacity = () => {
      const { currentTime, duration } = video;

      if (Number.isFinite(duration) && duration > 0) {
        if (currentTime < FADE_SECONDS) {
          setOpacity(Math.max(0, Math.min(1, currentTime / FADE_SECONDS)));
        } else if (duration - currentTime < FADE_SECONDS) {
          setOpacity(Math.max(0, Math.min(1, (duration - currentTime) / FADE_SECONDS)));
        } else {
          setOpacity(1);
        }
      }

      rafRef.current = requestAnimationFrame(updateOpacity);
    };

    const restart = () => {
      setOpacity(0);
      restartTimerRef.current = window.setTimeout(() => {
        video.currentTime = 0;
        void video.play();
      }, 100);
    };

    video.addEventListener("ended", restart);
    rafRef.current = requestAnimationFrame(updateOpacity);
    void video.play();

    return () => {
      video.removeEventListener("ended", restart);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (restartTimerRef.current) window.clearTimeout(restartTimerRef.current);
    };
  }, []);

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} style={style}>
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        preload="auto"
        className={`absolute h-full w-full object-cover ${videoClassName}`}
        style={{ opacity }}
      />
    </div>
  );
};

export default SeamlessVideoBackdrop;

