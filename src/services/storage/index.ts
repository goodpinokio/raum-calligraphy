import { localStorageAdapter } from './localStorageAdapter';
import type { ArchiveRepository } from './types';

// 추후 Supabase 연동 시 `supabaseAdapter`로 한 줄만 교체하면 전체 앱이 전환됩니다.
export const archiveRepo: ArchiveRepository = localStorageAdapter;

export * from './types';
export { BANK_INFO } from './constants';
