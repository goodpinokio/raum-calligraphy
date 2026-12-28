import {
  DEFAULT_SITE_SETTINGS,
  SEED_ARTWORKS,
  SEED_CLASS_INQUIRIES,
  SEED_INQUIRIES,
  SEED_JOURNAL,
} from './seedData';
import type {
  AcquisitionInquiry,
  ArchiveRepository,
  Artwork,
  ClassInquiry,
  InquiryStatus,
  JournalPost,
  SiteSettings,
} from './types';

const KEYS = {
  ARTWORKS: 'raum_archive_v2_artworks',
  JOURNAL: 'raum_archive_v2_journal',
  INQUIRIES: 'raum_archive_v2_inquiries',
  CLASS_INQUIRIES: 'raum_archive_v2_class_inquiries',
  SETTINGS: 'raum_archive_v2_site_settings',
  ADMIN_PASS: 'raum_archive_v2_admin_pass',
  SEEDED: 'raum_archive_v2_seeded',
} as const;

const DEFAULT_PASSCODE = '1234';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function ensureSeeded(): void {
  if (localStorage.getItem(KEYS.SEEDED)) return;
  if (!localStorage.getItem(KEYS.ARTWORKS)) {
    writeStorage(KEYS.ARTWORKS, SEED_ARTWORKS);
  }
  if (!localStorage.getItem(KEYS.JOURNAL)) {
    writeStorage(KEYS.JOURNAL, SEED_JOURNAL);
  }
  if (!localStorage.getItem(KEYS.INQUIRIES)) {
    writeStorage(KEYS.INQUIRIES, SEED_INQUIRIES);
  }
  if (!localStorage.getItem(KEYS.CLASS_INQUIRIES)) {
    writeStorage(KEYS.CLASS_INQUIRIES, SEED_CLASS_INQUIRIES);
  }
  if (!localStorage.getItem(KEYS.SETTINGS)) {
    writeStorage(KEYS.SETTINGS, DEFAULT_SITE_SETTINGS);
  }
  localStorage.setItem(KEYS.SEEDED, 'true');
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const localStorageAdapter: ArchiveRepository = {
  async getArtworks(): Promise<Artwork[]> {
    ensureSeeded();
    const list = readStorage<Artwork[]>(KEYS.ARTWORKS, SEED_ARTWORKS);
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async getArtworkById(id: string): Promise<Artwork | undefined> {
    const list = await this.getArtworks();
    return list.find((item) => item.id === id);
  },

  async saveArtwork(input): Promise<Artwork> {
    ensureSeeded();
    const list = readStorage<Artwork[]>(KEYS.ARTWORKS, SEED_ARTWORKS);
    const now = new Date().toISOString();

    const normalizedList = input.isHero
      ? list.map((item) => ({ ...item, isHero: item.id === input.id }))
      : list;

    if (input.id) {
      const idx = normalizedList.findIndex((item) => item.id === input.id);
      if (idx !== -1) {
        const updated: Artwork = {
          ...normalizedList[idx],
          ...input,
          id: input.id,
          createdAt: input.createdAt || normalizedList[idx].createdAt,
        };
        normalizedList[idx] = updated;
        writeStorage(KEYS.ARTWORKS, normalizedList);
        return updated;
      }
    }

    const created: Artwork = {
      ...input,
      id: input.id || generateId('work'),
      createdAt: input.createdAt || now,
    };
    writeStorage(KEYS.ARTWORKS, [created, ...normalizedList]);
    return created;
  },

  async deleteArtwork(id: string): Promise<void> {
    ensureSeeded();
    const list = readStorage<Artwork[]>(KEYS.ARTWORKS, SEED_ARTWORKS);
    writeStorage(
      KEYS.ARTWORKS,
      list.filter((item) => item.id !== id)
    );
  },

  async toggleArtworkStatus(id: string): Promise<Artwork | undefined> {
    ensureSeeded();
    const list = readStorage<Artwork[]>(KEYS.ARTWORKS, SEED_ARTWORKS);
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return undefined;
    const updated: Artwork = {
      ...list[idx],
      status: list[idx].status === 'available' ? 'sold' : 'available',
    };
    list[idx] = updated;
    writeStorage(KEYS.ARTWORKS, list);
    return updated;
  },

  async getJournalPosts(): Promise<JournalPost[]> {
    ensureSeeded();
    const list = readStorage<JournalPost[]>(KEYS.JOURNAL, SEED_JOURNAL);
    return [...list].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  },

  async getJournalPostById(id: string): Promise<JournalPost | undefined> {
    const list = await this.getJournalPosts();
    return list.find((item) => item.id === id);
  },

  async saveJournalPost(input): Promise<JournalPost> {
    ensureSeeded();
    const list = readStorage<JournalPost[]>(KEYS.JOURNAL, SEED_JOURNAL);
    const today = new Date().toISOString().slice(0, 10);

    if (input.id) {
      const idx = list.findIndex((item) => item.id === input.id);
      if (idx !== -1) {
        const updated: JournalPost = {
          ...list[idx],
          ...input,
          id: input.id,
          publishedAt: input.publishedAt || list[idx].publishedAt,
        };
        list[idx] = updated;
        writeStorage(KEYS.JOURNAL, list);
        return updated;
      }
    }

    const created: JournalPost = {
      ...input,
      id: input.id || generateId('journal'),
      publishedAt: input.publishedAt || today,
    };
    writeStorage(KEYS.JOURNAL, [created, ...list]);
    return created;
  },

  async deleteJournalPost(id: string): Promise<void> {
    ensureSeeded();
    const list = readStorage<JournalPost[]>(KEYS.JOURNAL, SEED_JOURNAL);
    writeStorage(
      KEYS.JOURNAL,
      list.filter((item) => item.id !== id)
    );
  },

  async getAcquisitionInquiries(): Promise<AcquisitionInquiry[]> {
    ensureSeeded();
    const list = readStorage<AcquisitionInquiry[]>(KEYS.INQUIRIES, SEED_INQUIRIES);
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async createAcquisitionInquiry(input): Promise<AcquisitionInquiry> {
    ensureSeeded();
    const list = readStorage<AcquisitionInquiry[]>(KEYS.INQUIRIES, SEED_INQUIRIES);
    const created: AcquisitionInquiry = {
      ...input,
      id: generateId('inq'),
      status: '입금대기',
      createdAt: new Date().toISOString(),
    };
    writeStorage(KEYS.INQUIRIES, [created, ...list]);
    return created;
  },

  async updateAcquisitionStatus(
    id: string,
    status: InquiryStatus
  ): Promise<AcquisitionInquiry | undefined> {
    ensureSeeded();
    const list = readStorage<AcquisitionInquiry[]>(KEYS.INQUIRIES, SEED_INQUIRIES);
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return undefined;
    list[idx] = { ...list[idx], status };
    writeStorage(KEYS.INQUIRIES, list);
    return list[idx];
  },

  async deleteAcquisitionInquiry(id: string): Promise<void> {
    ensureSeeded();
    const list = readStorage<AcquisitionInquiry[]>(KEYS.INQUIRIES, SEED_INQUIRIES);
    writeStorage(
      KEYS.INQUIRIES,
      list.filter((item) => item.id !== id)
    );
  },

  async getClassInquiries(): Promise<ClassInquiry[]> {
    ensureSeeded();
    const list = readStorage<ClassInquiry[]>(KEYS.CLASS_INQUIRIES, SEED_CLASS_INQUIRIES);
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async createClassInquiry(input): Promise<ClassInquiry> {
    ensureSeeded();
    const list = readStorage<ClassInquiry[]>(KEYS.CLASS_INQUIRIES, SEED_CLASS_INQUIRIES);
    const created: ClassInquiry = {
      ...input,
      id: generateId('cls'),
      createdAt: new Date().toISOString(),
    };
    writeStorage(KEYS.CLASS_INQUIRIES, [created, ...list]);
    return created;
  },

  async deleteClassInquiry(id: string): Promise<void> {
    ensureSeeded();
    const list = readStorage<ClassInquiry[]>(KEYS.CLASS_INQUIRIES, SEED_CLASS_INQUIRIES);
    writeStorage(
      KEYS.CLASS_INQUIRIES,
      list.filter((item) => item.id !== id)
    );
  },

  async getSiteSettings(): Promise<SiteSettings> {
    ensureSeeded();
    const saved = readStorage<Partial<SiteSettings>>(KEYS.SETTINGS, {});
    return { ...DEFAULT_SITE_SETTINGS, ...saved };
  },

  async saveSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
    ensureSeeded();
    const merged: SiteSettings = { ...DEFAULT_SITE_SETTINGS, ...settings };
    writeStorage(KEYS.SETTINGS, merged);
    return merged;
  },

  async verifyAdminPassword(password: string): Promise<boolean> {
    const stored = localStorage.getItem(KEYS.ADMIN_PASS) || DEFAULT_PASSCODE;
    return password === stored;
  },

  async changeAdminPassword(
    currentPassword: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> {
    const stored = localStorage.getItem(KEYS.ADMIN_PASS) || DEFAULT_PASSCODE;
    if (currentPassword !== stored) {
      return { ok: false, error: '현재 비밀번호가 일치하지 않습니다.' };
    }
    if (newPassword.trim().length < 4) {
      return { ok: false, error: '새 비밀번호는 4자 이상으로 입력해 주세요.' };
    }
    localStorage.setItem(KEYS.ADMIN_PASS, newPassword.trim());
    return { ok: true };
  },

  async resetSeedData(): Promise<void> {
    writeStorage(KEYS.ARTWORKS, SEED_ARTWORKS);
    writeStorage(KEYS.JOURNAL, SEED_JOURNAL);
    writeStorage(KEYS.INQUIRIES, SEED_INQUIRIES);
    writeStorage(KEYS.CLASS_INQUIRIES, SEED_CLASS_INQUIRIES);
    writeStorage(KEYS.SETTINGS, DEFAULT_SITE_SETTINGS);
    localStorage.setItem(KEYS.SEEDED, 'true');
  },
};
