import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { archiveRepo, type Artwork } from '../../services/storage';
import { MOOD_META } from '../../utils/format';
import { LiveArtworkSurface } from './LiveArtworkSurface';

interface ExhibitionModeModalProps {
  initialArtworkId: string | null;
  onClose: () => void;
}

export function ExhibitionModeModal({
  initialArtworkId,
  onClose,
}: ExhibitionModeModalProps) {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [index, setIndex] = useState(0);
  const [liveMotion, setLiveMotion] = useState(true);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    archiveRepo.getArtworks().then((list) => {
      if (cancelled || list.length === 0) return;
      setArtworks(list);
      if (initialArtworkId) {
        const found = list.findIndex((w) => w.id === initialArtworkId);
        if (found >= 0) setIndex(found);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [initialArtworkId]);

  // Lock body scroll while exhibition mode is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const goPrev = useCallback(() => {
    setIndex((i) => (artworks.length === 0 ? 0 : (i - 1 + artworks.length) % artworks.length));
  }, [artworks.length]);

  const goNext = useCallback(() => {
    setIndex((i) => (artworks.length === 0 ? 0 : (i + 1) % artworks.length));
  }, [artworks.length]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, goPrev, goNext]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 48) {
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  const current = artworks[index];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D0D0D] text-[#F5F5F2] flex flex-col justify-between select-none"
      role="dialog"
      aria-modal="true"
      aria-label="전시관 몰입 감상 모드"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Mood Spotlight */}
      {current && (
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[72vh] w-[72vw] max-w-[820px] rounded-full mood-spotlight blur-3xl"
          style={{
            background: `radial-gradient(circle, ${MOOD_META[current.mood].spotlightTint} 0%, rgba(255,255,255,0.04) 45%, transparent 72%)`,
          }}
        />
      )}

      {/* Minimal Top Bar: Live Motion Toggle & Exit */}
      <div className="relative z-10 flex items-center justify-between px-6 sm:px-10 pt-5 pb-2">
        <span className="font-display text-xs tracking-[0.26em] uppercase text-[#9C9A95]">
          RAUM Exhibition · {artworks.length > 0 ? `${String(index + 1).padStart(2, '0')} / ${String(artworks.length).padStart(2, '0')}` : ''}
        </span>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setLiveMotion((v) => !v)}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[11px] tracking-[0.12em] transition-colors cursor-pointer ${
              liveMotion
                ? 'border-[#B22222] bg-[#B22222]/90 text-[#FAF9F6]'
                : 'border-[#2E2E2E] text-[#9C9A95] hover:text-[#F5F5F2]'
            }`}
          >
            {liveMotion ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {liveMotion ? '움직임 켜짐' : '움직임 꺼짐'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 border border-[#2E2E2E] px-3.5 py-1.5 text-xs tracking-[0.14em] text-[#F5F5F2] hover:border-[#B22222] hover:text-[#B22222] transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            나가기
          </button>
        </div>
      </div>

      {/* Center Artwork Stage */}
      <div className="relative z-10 flex-1 flex items-center justify-between px-3 sm:px-8 min-h-0">
        <button
          type="button"
          onClick={goPrev}
          aria-label="이전 작품"
          className="hidden sm:flex h-12 w-12 items-center justify-center text-[#9C9A95] hover:text-[#F5F5F2] transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="h-7 w-7 stroke-[1.2]" />
        </button>

        <div className="flex-1 h-full flex items-center justify-center px-2 py-4 min-h-0">
          {current ? (
            <LiveArtworkSurface
              key={`${current.id}-${liveMotion}`}
              imageUrl={current.imageUrl}
              videoUrl={current.videoUrl}
              title={current.title}
              mood={current.mood}
              liveMotion={liveMotion}
              className="h-full w-full max-h-[70vh] max-w-4xl"
              imgClassName="max-h-[68vh] max-w-full object-contain"
            />
          ) : (
            <p className="text-xs tracking-[0.2em] text-[#9C9A95]">작품을 불러오는 중...</p>
          )}
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="다음 작품"
          className="hidden sm:flex h-12 w-12 items-center justify-center text-[#9C9A95] hover:text-[#F5F5F2] transition-colors cursor-pointer shrink-0"
        >
          <ChevronRight className="h-7 w-7 stroke-[1.2]" />
        </button>
      </div>

      {/* Ultra-minimal Bottom Caption: Title, Year, Calligraphy Text ONLY */}
      {current && (
        <div className="relative z-10 px-6 pb-6 pt-2 text-center space-y-1.5">
          <div className="flex items-center justify-center gap-3 text-xs text-[#F5F5F2]/90">
            <span className="font-serif-kr">{current.title}</span>
            <span className="text-[#6B6965]">·</span>
            <span className="font-display text-sm text-[#9C9A95]">{current.year}</span>
          </div>
          {current.calligraphyText && (
            <p className="text-[11px] text-[#9C9A95] tracking-wide max-w-xl mx-auto truncate">
              {current.calligraphyText.replace(/\n+/g, ' / ')}
            </p>
          )}
          <div className="sm:hidden flex items-center justify-center gap-8 pt-2 text-[#9C9A95]">
            <button type="button" onClick={goPrev} className="p-1 text-xs">
              ← 이전
            </button>
            <button type="button" onClick={goNext} className="p-1 text-xs">
              다음 →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
