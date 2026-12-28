import type { ArtworkMood } from '../../services/storage/types';
import { MOOD_META } from '../../utils/format';

interface MoodStageProps {
  mood: ArtworkMood;
  calligraphyText: string;
  oneLiner?: string;
}

export function MoodStage({ mood, calligraphyText, oneLiner }: MoodStageProps) {
  const lines = calligraphyText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const meta = MOOD_META[mood];
  const motionClass =
    mood === 'warm'
      ? 'mood-warm-text'
      : mood === 'festive'
      ? 'mood-festive-text'
      : 'mood-calm-text';

  return (
    <div className="border-t border-b border-[#E6E4DF] py-7 space-y-5">
      <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.22em] uppercase text-[#6B6965]">
        <span>Calligraphy Transcription</span>
        <span className="inline-flex items-center gap-1.5 text-[#141414]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#B22222]" />
          {meta.warmthLabel}
        </span>
      </div>

      <div className="space-y-1.5">
        {lines.map((line, idx) => (
          <p
            key={idx}
            className={`${motionClass} font-serif-kr text-xl sm:text-2xl font-normal leading-relaxed text-[#141414]`}
            style={{ animationDelay: `${idx * 220}ms` }}
          >
            {line}
          </p>
        ))}
      </div>

      {oneLiner && (
        <p className="text-xs leading-relaxed text-[#6B6965] pt-1">
          &ldquo;{oneLiner}&rdquo;
        </p>
      )}
    </div>
  );
}
