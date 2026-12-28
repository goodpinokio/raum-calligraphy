import { useRef, useState, type PointerEvent } from 'react';
import type { ArtworkMood } from '../../services/storage/types';
import { MOOD_META } from '../../utils/format';

interface HeroFrame3DProps {
  imageUrl: string;
  title: string;
  mood?: ArtworkMood;
  darkBackground?: boolean;
}

export function HeroFrame3D({
  imageUrl,
  title,
  mood = 'warm',
  darkBackground = true,
}: HeroFrame3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 1.5, ry: -3.5 });
  const [isInteracting, setIsInteracting] = useState(false);

  const maxAngle = 10;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      rx: -ny * maxAngle,
      ry: nx * maxAngle,
    });
    setIsInteracting(true);
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 1.5, ry: -3.5 });
    setIsInteracting(false);
  };

  const shadowX = Math.round(-tilt.ry * 2.4 + 10);
  const shadowY = Math.round(tilt.rx * 2.4 + 26);
  const spotlightTint = MOOD_META[mood].spotlightTint;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex items-center justify-center py-6 sm:py-10 select-none touch-pan-y"
      style={{ perspective: '1300px' }}
    >
      {/* Subtle Museum Overhead Spotlight */}
      <div
        className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 h-[420px] w-[420px] rounded-full mood-spotlight blur-3xl"
        style={{
          background: darkBackground
            ? `radial-gradient(circle, rgba(250,245,235,0.22) 0%, ${spotlightTint} 44%, transparent 72%)`
            : `radial-gradient(circle, ${spotlightTint} 0%, transparent 70%)`,
        }}
      />

      {/* 3D Floating Framed Artwork */}
      <div
        className="relative w-full max-w-[330px] sm:max-w-[390px] transition-transform ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transitionDuration: isInteracting ? '110ms' : '700ms',
        }}
      >
        {/* Soft Cast Shadow */}
        <div
          className="pointer-events-none absolute inset-3 transition-all ease-out"
          style={{
            transform: `translateZ(-32px) translate(${shadowX}px, ${shadowY}px)`,
            background: darkBackground ? 'rgba(0, 0, 0, 0.72)' : 'rgba(20, 20, 20, 0.2)',
            filter: 'blur(26px)',
            transitionDuration: isInteracting ? '110ms' : '700ms',
          }}
        />

        {/* Museum Gallery Wood Frame */}
        <div
          className="relative p-3 sm:p-3.5 border border-[#463426]"
          style={{
            background:
              'linear-gradient(135deg, #6E533E 0%, #513C2B 48%, #634A36 78%, #3B2B1E 100%)',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.16), inset 0 -2px 5px rgba(0,0,0,0.45)',
          }}
        >
          {/* Inner Museum Mat Board */}
          <div className="bg-[#FAF8F3] p-4 sm:p-6 border border-[#2C2016]">
            <div className="relative overflow-hidden bg-[#FAF7F0]">
              <img
                src={imageUrl}
                alt={title}
                draggable={false}
                className="block w-full h-auto object-contain"
              />
              {/* Museum Anti-Reflective Glass Sheen */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(${115 + tilt.ry * 2.2}deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.02) 36%, transparent 64%)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
