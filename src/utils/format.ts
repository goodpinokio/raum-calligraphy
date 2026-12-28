import type { ArtworkMood } from '../services/storage/types';

export function formatKrw(amount: number): string {
  return `₩${amount.toLocaleString('ko-KR')}`;
}

export function formatDateKr(isoOrDate: string): string {
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export const MOOD_META: Record<
  ArtworkMood,
  {
    label: string;
    enLabel: string;
    description: string;
    spotlightTint: string;
    warmthLabel: string;
  }
> = {
  warm: {
    label: '온기',
    enLabel: 'Warm',
    description: '노을빛 앰버 스포트라이트와 부드럽게 피어오르는 텍스트',
    spotlightTint: 'rgba(229, 122, 53, 0.22)',
    warmthLabel: '3200K · Sunset Amber Spotlight',
  },
  calm: {
    label: '고요',
    enLabel: 'Calm',
    description: '차분한 미색 안개 스포트라이트와 느린 호흡의 페이드인',
    spotlightTint: 'rgba(130, 152, 146, 0.18)',
    warmthLabel: '5400K · Cool Mist Spotlight',
  },
  festive: {
    label: '화사함',
    enLabel: 'Festive',
    description: '은은한 금빛·로즈 스포트라이트와 생동감 있는 문장 등장',
    spotlightTint: 'rgba(212, 161, 67, 0.24)',
    warmthLabel: '4000K · Warm Gold Spotlight',
  },
};
