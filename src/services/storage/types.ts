export type ArtworkMood = 'warm' | 'calm' | 'festive';
export type ArtworkStatus = 'available' | 'sold';
export type FrameStyle = 'wood' | 'scroll';
export type ArtworkCategory = '수채캘리' | '보태니컬' | '먹글씨';

export interface Artwork {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  dimensions: string;
  medium: string;
  category: ArtworkCategory;
  frameStyle: FrameStyle;
  status: ArtworkStatus;
  price: number;
  imageUrl: string;
  videoUrl?: string;
  accentColor: string;
  calligraphyText: string;
  oneLiner?: string;
  mood: ArtworkMood;
  description: string;
  featured: boolean;
  isHero: boolean;
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  brandSubtext: string;
  artistName: string;
  artistBio: string;
  classGuide: string;
  instagramHandle: string;
  instagramUrl: string;
  contactEmail: string;
  classHours: string;
}

export type JournalCategory = '작업 노트' | '수업 일상' | '전시 기록';

export interface JournalPost {
  id: string;
  title: string;
  category: JournalCategory;
  excerpt: string;
  content: string;
  coverImage: string;
  publishedAt: string;
  readTime: string;
}

export type InquiryStatus = '입금대기' | '입금확인' | '배송완료';

export interface AcquisitionInquiry {
  id: string;
  artworkId: string;
  artworkTitle: string;
  artworkPrice: number;
  applicantName: string;
  phone: string;
  address: string;
  depositorName: string;
  memo?: string;
  status: InquiryStatus;
  createdAt: string;
}

export type ClassInquiryType = '정규반·원데이' | '기관·기업 출강' | '작품·브랜드 의뢰';

export interface ClassInquiry {
  id: string;
  name: string;
  contact: string;
  inquiryType: ClassInquiryType;
  message: string;
  createdAt: string;
}

export interface ArchiveRepository {
  getArtworks(): Promise<Artwork[]>;
  getArtworkById(id: string): Promise<Artwork | undefined>;
  saveArtwork(
    artwork: Omit<Artwork, 'id' | 'createdAt'> & { id?: string; createdAt?: string }
  ): Promise<Artwork>;
  deleteArtwork(id: string): Promise<void>;
  toggleArtworkStatus(id: string): Promise<Artwork | undefined>;

  getJournalPosts(): Promise<JournalPost[]>;
  getJournalPostById(id: string): Promise<JournalPost | undefined>;
  saveJournalPost(
    post: Omit<JournalPost, 'id' | 'publishedAt'> & { id?: string; publishedAt?: string }
  ): Promise<JournalPost>;
  deleteJournalPost(id: string): Promise<void>;

  getAcquisitionInquiries(): Promise<AcquisitionInquiry[]>;
  createAcquisitionInquiry(
    inquiry: Omit<AcquisitionInquiry, 'id' | 'status' | 'createdAt'>
  ): Promise<AcquisitionInquiry>;
  updateAcquisitionStatus(
    id: string,
    status: InquiryStatus
  ): Promise<AcquisitionInquiry | undefined>;
  deleteAcquisitionInquiry(id: string): Promise<void>;

  getClassInquiries(): Promise<ClassInquiry[]>;
  createClassInquiry(inquiry: Omit<ClassInquiry, 'id' | 'createdAt'>): Promise<ClassInquiry>;
  deleteClassInquiry(id: string): Promise<void>;

  // Site Settings & Admin Passcode
  getSiteSettings(): Promise<SiteSettings>;
  saveSiteSettings(settings: SiteSettings): Promise<SiteSettings>;
  verifyAdminPassword(password: string): Promise<boolean>;
  changeAdminPassword(currentPassword: string, newPassword: string): Promise<{ ok: boolean; error?: string }>;

  resetSeedData(): Promise<void>;
}
