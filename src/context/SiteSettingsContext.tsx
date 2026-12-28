import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { archiveRepo, type SiteSettings } from '../services/storage';
import { DEFAULT_SITE_SETTINGS } from '../services/storage/seedData';
import { SiteSettingsContext } from './useSiteSettings';

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [isExhibitionOpen, setIsExhibitionOpen] = useState(false);
  const [exhibitionArtworkId, setExhibitionArtworkId] = useState<string | null>(null);

  const refreshSettings = useCallback(async () => {
    const loaded = await archiveRepo.getSiteSettings();
    setSettings(loaded);
  }, []);

  useEffect(() => {
    let cancelled = false;
    archiveRepo.getSiteSettings().then((loaded) => {
      if (!cancelled) setSettings(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateSettings = useCallback(async (next: SiteSettings) => {
    const saved = await archiveRepo.saveSiteSettings(next);
    setSettings(saved);
  }, []);

  const openExhibition = useCallback((artworkId?: string) => {
    setExhibitionArtworkId(artworkId || null);
    setIsExhibitionOpen(true);
  }, []);

  const closeExhibition = useCallback(() => {
    setIsExhibitionOpen(false);
  }, []);

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        refreshSettings,
        updateSettings,
        exhibitionArtworkId,
        isExhibitionOpen,
        openExhibition,
        closeExhibition,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}
