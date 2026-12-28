import type { CSSProperties } from 'react';
import type { ArtworkMood } from '../../services/storage/types';
import { useResolvedVideoUrl } from '../../services/storage/mediaStore';

interface LiveArtworkSurfaceProps {
  imageUrl: string;
  videoUrl?: string;
  title: string;
  mood: ArtworkMood;
  liveMotion: boolean;
  className?: string;
  imgClassName?: string;
  imgStyle?: CSSProperties;
}

const CALM_MOTES = [
  { left: '18%', top: '70%', size: 22, delay: '0s', duration: '9s' },
  { left: '42%', top: '58%', size: 30, delay: '1.8s', duration: '11s' },
  { left: '68%', top: '75%', size: 18, delay: '3.2s', duration: '8.5s' },
  { left: '80%', top: '42%', size: 26, delay: '0.9s', duration: '10.5s' },
  { left: '28%', top: '34%', size: 20, delay: '2.5s', duration: '9.5s' },
];

const FESTIVE_SPARKLES = [
  { left: '22%', top: '28%', size: 5, delay: '0s', duration: '4.4s', color: '#F6D87A' },
  { left: '74%', top: '24%', size: 6, delay: '1.1s', duration: '5.2s', color: '#FAF0C8' },
  { left: '34%', top: '62%', size: 4, delay: '2.3s', duration: '4.8s', color: '#E8A87C' },
  { left: '65%', top: '66%', size: 5, delay: '0.7s', duration: '5.6s', color: '#F6D87A' },
  { left: '48%', top: '18%', size: 4, delay: '1.8s', duration: '4.2s', color: '#FAF0C8' },
  { left: '82%', top: '48%', size: 5, delay: '2.9s', duration: '5.0s', color: '#D4A143' },
  { left: '16%', top: '52%', size: 4, delay: '1.4s', duration: '4.6s', color: '#F6D87A' },
];

export function LiveArtworkSurface({
  imageUrl,
  videoUrl,
  title,
  mood,
  liveMotion,
  className = '',
  imgClassName = 'max-h-full max-w-full object-contain',
  imgStyle,
}: LiveArtworkSurfaceProps) {
  const resolvedVideoUrl = useResolvedVideoUrl(videoUrl);

  // If artwork has an uploaded MP4/WebM clip and live motion is active (or default video playback)
  if (resolvedVideoUrl && liveMotion) {
    return (
      <div className={`relative overflow-hidden flex items-center justify-center ${className}`}>
        <video
          src={resolvedVideoUrl}
          poster={imageUrl}
          autoPlay
          loop
          muted
          playsInline
          className={imgClassName}
          style={imgStyle}
        />
      </div>
    );
  }

  const motionImgClass = !liveMotion
    ? ''
    : mood === 'warm'
    ? 'live-warm-img'
    : mood === 'calm'
    ? 'live-calm-img'
    : 'live-festive-img';

  return (
    <div className={`relative overflow-hidden flex items-center justify-center ${className}`}>
      <img
        src={imageUrl}
        alt={title}
        draggable={false}
        className={`${imgClassName} ${motionImgClass}`}
        style={imgStyle}
      />

      {/* Mood-driven atmospheric particle & glow overlays when Live Motion is active */}
      {liveMotion && mood === 'warm' && (
        <div
          className="pointer-events-none absolute inset-0 live-warm-flare mix-blend-screen"
          style={{
            background:
              'radial-gradient(circle at 60% 35%, rgba(246, 196, 83, 0.34) 0%, rgba(229, 122, 53, 0.16) 40%, transparent 72%)',
          }}
        />
      )}

      {liveMotion && mood === 'calm' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {CALM_MOTES.map((mote, i) => (
            <span
              key={i}
              className="absolute rounded-full live-ink-mote blur-[3px]"
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                background: 'radial-gradient(circle, rgba(20,20,20,0.22) 0%, transparent 72%)',
                animationDelay: mote.delay,
                animationDuration: mote.duration,
              }}
            />
          ))}
        </div>
      )}

      {liveMotion && mood === 'festive' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {FESTIVE_SPARKLES.map((sp, i) => (
            <span
              key={i}
              className="absolute rounded-full live-sparkle"
              style={{
                left: sp.left,
                top: sp.top,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                backgroundColor: sp.color,
                boxShadow: `0 0 8px ${sp.color}`,
                animationDelay: sp.delay,
                animationDuration: sp.duration,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
