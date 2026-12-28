import { createContext, useContext } from 'react';
import type { SiteSettings } from '../services/storage';

export interface SiteContextValue {
  settings: SiteSettings;
  refreshSettings: () => Promise<void>;
  updateSettings: (next: SiteSettings) => Promise<void>;
  exhibitionArtworkId: string | null;
  isExhibitionOpen: boolean;
  openExhibition: (artworkId?: string) => void;
  closeExhibition: () => void;
}

export const SiteSettingsContext = createContext<SiteContextValue | null>(null);

export function useSiteSettings(): SiteContextValue {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error('useSiteSettings must be used inside SiteSettingsProvider');
  }
  return ctx;
}
