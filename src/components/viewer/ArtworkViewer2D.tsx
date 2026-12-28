import { useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import { Maximize2, Pause, Play, RotateCcw, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import type { ArtworkMood } from '../../services/storage/types';
import { LiveArtworkSurface } from './LiveArtworkSurface';

interface ArtworkViewer2DProps {
  imageUrl: string;
  videoUrl?: string;
  title: string;
  mood: ArtworkMood;
}

export function ArtworkViewer2D({
  imageUrl,
  videoUrl,
  title,
  mood,
}: ArtworkViewer2DProps) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [liveMotion, setLiveMotion] = useState(Boolean(videoUrl));
  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  const clampScale = (next: number) => Math.min(3.5, Math.max(1, Number(next.toFixed(2))));

  const updateZoom = (nextScale: number) => {
    const clamped = clampScale(nextScale);
    setScale(clamped);
    if (clamped === 1) {
      setOffset({ x: 0, y: 0 });
    } else if (liveMotion) {
      // Pause motion while inspecting fine brush details
      setLiveMotion(false);
    }
  };

  const handleReset = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || scale > 1) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      updateZoom(scale + delta);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (scale <= 1) return;
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging || scale <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const limit = (scale - 1) * 240;
    setOffset({
      x: Math.max(-limit, Math.min(limit, dragStartRef.current.ox + dx)),
      y: Math.max(-limit, Math.min(limit, dragStartRef.current.oy + dy)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleDoubleClick = () => {
    if (scale > 1.1) {
      handleReset();
    } else {
      updateZoom(2.2);
    }
  };

  const handleToggleLiveMotion = () => {
    const next = !liveMotion;
    if (next && scale > 1) {
      handleReset();
    }
    setLiveMotion(next);
  };

  return (
    <div>
      {/* Dark Gallery Canvas Stage */}
      <div
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        className={`relative h-[460px] sm:h-[600px] w-full overflow-hidden flex items-center justify-center p-6 sm:p-10 select-none ${
          scale > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
        }`}
        style={{ touchAction: scale > 1 ? 'none' : 'pan-y' }}
      >
        <LiveArtworkSurface
          imageUrl={imageUrl}
          videoUrl={videoUrl}
          title={title}
          mood={mood}
          liveMotion={liveMotion && scale === 1}
          className="h-full w-full"
          imgClassName="max-h-full max-w-full object-contain transition-transform duration-150 ease-out"
          imgStyle={
            scale > 1
              ? {
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                  transitionDuration: dragging ? '0ms' : '180ms',
                }
              : undefined
          }
        />

        <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-3 text-[10px] tracking-[0.22em] uppercase text-[#F5F5F2]/75">
          <span>{scale.toFixed(1)}× {scale > 1 ? 'DETAIL ZOOM' : 'ORIGINAL SCALE'}</span>
          {liveMotion && scale === 1 && (
            <span className="inline-flex items-center gap-1 text-[#F6C453]">
              <Sparkles className="h-3 w-3" />
              LIVE ART
            </span>
          )}
        </div>
      </div>

      {/* Minimalist Hairline Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#262626] pt-4 text-[#9C9A95]">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleToggleLiveMotion}
            className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[11px] tracking-[0.12em] transition-colors cursor-pointer ${
              liveMotion
                ? 'border-[#B22222] bg-[#B22222] text-[#FAF9F6]'
                : 'border-[#333333] text-[#F5F5F2] hover:border-[#F5F5F2]'
            }`}
          >
            {liveMotion ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {liveMotion ? '움직임 끄기' : '움직임 켜기'}
          </button>
          <p className="text-[11px] hidden sm:block">
            더블클릭 또는 슬라이더로 수채 번짐과 먹의 붓결을 확대해 보세요.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => updateZoom(scale - 0.5)}
            disabled={scale <= 1}
            aria-label="축소"
            className="p-1.5 text-[#F5F5F2] hover:text-[#B22222] disabled:opacity-30 transition-colors cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>

          <input
            type="range"
            min="1"
            max="3.5"
            step="0.1"
            value={scale}
            onChange={(e) => updateZoom(parseFloat(e.target.value))}
            aria-label="확대 배율"
            className="w-24 sm:w-32 accent-[#B22222] cursor-pointer"
          />

          <button
            type="button"
            onClick={() => updateZoom(scale + 0.5)}
            disabled={scale >= 3.5}
            aria-label="확대"
            className="p-1.5 text-[#F5F5F2] hover:text-[#B22222] disabled:opacity-30 transition-colors cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => updateZoom(scale > 1.8 ? 1 : 2.5)}
            className="hidden sm:inline-flex items-center gap-1 border-b border-transparent hover:border-[#B22222] px-1.5 py-1 text-[10px] tracking-[0.18em] uppercase text-[#F5F5F2] cursor-pointer"
          >
            <Maximize2 className="h-3 w-3" />
            {scale > 1.8 ? '1.0×' : '2.5×'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={scale === 1 && offset.x === 0 && offset.y === 0}
            className="inline-flex items-center gap-1 px-1.5 py-1 text-[10px] tracking-[0.18em] uppercase text-[#9C9A95] hover:text-[#F5F5F2] disabled:opacity-30 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
