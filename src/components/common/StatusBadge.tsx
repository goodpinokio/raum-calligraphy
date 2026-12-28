import type { ArtworkMood, ArtworkStatus } from '../../services/storage/types';
import { MOOD_META } from '../../utils/format';

export function StatusBadge({
  status,
  dark = false,
}: {
  status: ArtworkStatus;
  accentColor?: string;
  dark?: boolean;
}) {
  if (status === 'available') {
    return (
      <span
        className={`inline-flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase ${
          dark ? 'text-[#F5F5F2]' : 'text-[#141414]'
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#B22222]" />
        Available
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase ${
        dark ? 'text-[#8C8A84]' : 'text-[#6B6965]'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#8C8A84]" />
      Sold Out
    </span>
  );
}

export function MoodBadge({
  mood,
  dark = false,
}: {
  mood: ArtworkMood;
  accentColor?: string;
  dark?: boolean;
}) {
  const info = MOOD_META[mood];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase ${
        dark ? 'text-[#9C9A95]' : 'text-[#6B6965]'
      }`}
    >
      {info.enLabel} · {info.label}
    </span>
  );
}
