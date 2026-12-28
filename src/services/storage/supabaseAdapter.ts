import type { ArchiveRepository } from './types';

/**
 * Supabase Migration Adapter Template
 * -----------------------------------
 * 추후 백엔드(Supabase)를 연동할 때는 `@supabase/supabase-js`를 설치한 뒤
 * 아래 스텁 메서드들을 `supabase.from('...').select/upsert/delete` 호출로 교체하고,
 * `src/services/storage/index.ts`에서 export 대상만 `supabaseAdapter`로 변경하면
 * 모든 UI 컴포넌트와 페이지를 수정 없이 그대로 사용할 수 있습니다.
 *
 * 권장 테이블 스키마:
 * - artworks (id, title, subtitle, year, dimensions, medium, category, frame_style, status, price, image_url, accent_color, calligraphy_text, mood, description, featured, is_hero, created_at)
 * - journal_posts (id, title, category, excerpt, content, cover_image, published_at, read_time)
 * - acquisition_inquiries (id, artwork_id, artwork_title, artwork_price, applicant_name, phone, address, depositor_name, memo, status, created_at)
 * - class_inquiries (id, name, contact, inquiry_type, message, created_at)
 */
const notConfigured = (method: string): never => {
  throw new Error(
    `[supabaseAdapter.${method}] Supabase 클라이언트가 아직 연결되지 않았습니다. src/services/storage/index.ts에서 localStorageAdapter를 사용하거나 Supabase 설정을 완료하세요.`
  );
};

export const supabaseAdapter: ArchiveRepository = {
  getArtworks: async () => notConfigured('getArtworks'),
  getArtworkById: async () => notConfigured('getArtworkById'),
  saveArtwork: async () => notConfigured('saveArtwork'),
  deleteArtwork: async () => notConfigured('deleteArtwork'),
  toggleArtworkStatus: async () => notConfigured('toggleArtworkStatus'),
  getJournalPosts: async () => notConfigured('getJournalPosts'),
  getJournalPostById: async () => notConfigured('getJournalPostById'),
  saveJournalPost: async () => notConfigured('saveJournalPost'),
  deleteJournalPost: async () => notConfigured('deleteJournalPost'),
  getAcquisitionInquiries: async () => notConfigured('getAcquisitionInquiries'),
  createAcquisitionInquiry: async () => notConfigured('createAcquisitionInquiry'),
  updateAcquisitionStatus: async () => notConfigured('updateAcquisitionStatus'),
  deleteAcquisitionInquiry: async () => notConfigured('deleteAcquisitionInquiry'),
  getClassInquiries: async () => notConfigured('getClassInquiries'),
  createClassInquiry: async () => notConfigured('createClassInquiry'),
  deleteClassInquiry: async () => notConfigured('deleteClassInquiry'),
  getSiteSettings: async () => notConfigured('getSiteSettings'),
  saveSiteSettings: async () => notConfigured('saveSiteSettings'),
  verifyAdminPassword: async () => notConfigured('verifyAdminPassword'),
  changeAdminPassword: async () => notConfigured('changeAdminPassword'),
  resetSeedData: async () => notConfigured('resetSeedData'),
};
