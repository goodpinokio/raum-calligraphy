import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  archiveRepo,
  type AcquisitionInquiry,
  type Artwork,
  type ArtworkCategory,
  type ArtworkMood,
  type ArtworkStatus,
  type ClassInquiry,
  type FrameStyle,
  type InquiryStatus,
  type JournalCategory,
  type JournalPost,
} from '../services/storage';
import {
  analyzeArtworkWithAI,
  getSavedGeminiKey,
  hasEnvGeminiKey,
  saveGeminiKey,
} from '../services/ai/geminiAnalysis';
import {
  compressImageFileToDataUrl,
  extractAccentColorFromImage,
} from '../utils/colorExtractor';
import { formatDateKr, formatKrw, MOOD_META } from '../utils/format';

type AdminTab = 'works' | 'journal' | 'inquiries';

const ADMIN_PASSCODE = '1234';
const SESSION_KEY = 'raum_admin_unlocked';

const EMPTY_ARTWORK_FORM: Omit<Artwork, 'id' | 'createdAt'> & { id?: string } = {
  title: '',
  subtitle: '',
  year: '2026',
  dimensions: '42 × 56 cm',
  medium: '아르쉬 코튼지 위 수채화, 송연묵, 인주',
  category: '수채캘리',
  frameStyle: 'wood',
  status: 'available',
  price: 680000,
  imageUrl: '/artworks/work-01.svg',
  accentColor: '#E57A35',
  calligraphyText: '',
  oneLiner: '',
  mood: 'warm',
  description: '',
  featured: true,
  isHero: false,
};

const EMPTY_JOURNAL_FORM: Omit<JournalPost, 'id' | 'publishedAt'> & {
  id?: string;
  publishedAt?: string;
} = {
  title: '',
  category: '작업 노트',
  excerpt: '',
  content: '',
  coverImage: '/journal/journal-01.svg',
  readTime: '3 min read',
};

export function AdminPage() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === 'true'
  );
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('works');
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [posts, setPosts] = useState<JournalPost[]>([]);
  const [inquiries, setInquiries] = useState<AcquisitionInquiry[]>([]);
  const [classInquiries, setClassInquiries] = useState<ClassInquiry[]>([]);
  const [toast, setToast] = useState('');

  // Gemini API Key State
  const [geminiKey, setGeminiKey] = useState(() => getSavedGeminiKey());
  const [keySavedMsg, setKeySavedMsg] = useState('');

  // Artwork Form State
  const [editingWork, setEditingWork] = useState(false);
  const [workForm, setWorkForm] = useState(EMPTY_ARTWORK_FORM);
  const [extractedPalette, setExtractedPalette] = useState<string[]>([]);
  const [analyzingAI, setAnalyzingAI] = useState(false);
  const [aiJournalDraft, setAiJournalDraft] = useState('');
  const [aiNotice, setAiNotice] = useState('');

  // Journal Form State
  const [editingPost, setEditingPost] = useState(false);
  const [postForm, setPostForm] = useState(EMPTY_JOURNAL_FORM);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    const [w, p, i, c] = await Promise.all([
      archiveRepo.getArtworks(),
      archiveRepo.getJournalPosts(),
      archiveRepo.getAcquisitionInquiries(),
      archiveRepo.getClassInquiries(),
    ]);
    setArtworks(w);
    setPosts(p);
    setInquiries(i);
    setClassInquiries(c);
  };

  useEffect(() => {
    if (!unlocked) return;
    let cancelled = false;
    Promise.all([
      archiveRepo.getArtworks(),
      archiveRepo.getJournalPosts(),
      archiveRepo.getAcquisitionInquiries(),
      archiveRepo.getClassInquiries(),
    ]).then(([w, p, i, c]) => {
      if (cancelled) return;
      setArtworks(w);
      setPosts(p);
      setInquiries(i);
      setClassInquiries(c);
    });
    return () => {
      cancelled = true;
    };
  }, [unlocked]);

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (passInput === ADMIN_PASSCODE) {
      sessionStorage.setItem(SESSION_KEY, 'true');
      setUnlocked(true);
      setAuthError('');
      setPassInput('');
    } else {
      setAuthError('비밀번호가 일치하지 않습니다. (초기 비밀번호: 1234)');
    }
  };

  const handleLock = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setUnlocked(false);
  };

  const handleSaveGeminiKey = () => {
    saveGeminiKey(geminiKey);
    setKeySavedMsg(geminiKey.trim() ? 'Gemini API 키 저장됨' : '저장된 키 초기화됨 (Mock 모드)');
    setTimeout(() => setKeySavedMsg(''), 2500);
  };

  const handleWorkImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      const { accentColor, palette } = await extractAccentColorFromImage(dataUrl);
      setWorkForm((prev) => ({
        ...prev,
        imageUrl: dataUrl,
        accentColor,
      }));
      setExtractedPalette(palette);
      showToast('작품 이미지 업로드 및 Canvas 대표 컬러 추출 완료');
    } catch {
      showToast('이미지 처리 중 오류가 발생했습니다.');
    }
  };

  const handleRunAIAnalysis = async () => {
    setAnalyzingAI(true);
    setAiNotice('');
    try {
      const result = await analyzeArtworkWithAI(workForm.imageUrl, {
        apiKey: geminiKey,
        existingTitle: workForm.title,
        existingPhrase: workForm.calligraphyText,
      });
      setWorkForm((prev) => ({
        ...prev,
        title: prev.title.trim() ? prev.title : result.suggestedTitle,
        calligraphyText: result.calligraphyText,
        oneLiner: result.oneLiner,
        description: prev.description.trim() ? prev.description : result.oneLiner,
        mood: result.recommendedMood,
        accentColor: result.accentColor,
      }));
      setExtractedPalette(result.palette);
      setAiJournalDraft(result.journalDraft);
      setAiNotice(result.notice || '');
      showToast(
        result.source === 'gemini'
          ? 'Gemini AI 작품 분석 완료'
          : '기본 Mock AI + Canvas 컬러 분석 완료'
      );
    } finally {
      setAnalyzingAI(false);
    }
  };

  const handleSendDraftToJournal = () => {
    if (!aiJournalDraft) return;
    setPostForm({
      ...EMPTY_JOURNAL_FORM,
      title: workForm.title
        ? `${workForm.title} — 작업 노트`
        : '새로운 수채화 캘리그래피 작업 노트',
      category: '작업 노트',
      excerpt: workForm.oneLiner || aiJournalDraft.split('\n')[0] || '',
      content: aiJournalDraft,
      coverImage: workForm.imageUrl,
    });
    setEditingPost(true);
    setTab('journal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveWork = async (e: FormEvent) => {
    e.preventDefault();
    if (!workForm.title.trim()) return;
    await archiveRepo.saveArtwork(workForm);
    await loadAll();
    setEditingWork(false);
    setWorkForm(EMPTY_ARTWORK_FORM);
    setExtractedPalette([]);
    setAiJournalDraft('');
    setAiNotice('');
    showToast('작품이 RAUM 아카이브에 저장되었습니다.');
  };

  const handleEditWork = (work: Artwork) => {
    setWorkForm({ ...work, oneLiner: work.oneLiner || '' });
    setExtractedPalette([work.accentColor]);
    setAiJournalDraft('');
    setAiNotice('');
    setEditingWork(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteWork = async (id: string) => {
    if (!window.confirm('이 작품을 아카이브에서 삭제하시겠습니까?')) return;
    await archiveRepo.deleteArtwork(id);
    await loadAll();
    showToast('작품이 삭제되었습니다.');
  };

  const handleToggleWorkStatus = async (id: string) => {
    await archiveRepo.toggleArtworkStatus(id);
    await loadAll();
    showToast('작품 상태가 변경되었습니다.');
  };

  const handlePostImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1200, 0.84);
      setPostForm((prev) => ({ ...prev, coverImage: dataUrl }));
    } catch {
      showToast('이미지 업로드에 실패했습니다.');
    }
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!postForm.title.trim()) return;
    await archiveRepo.saveJournalPost(postForm);
    await loadAll();
    setEditingPost(false);
    setPostForm(EMPTY_JOURNAL_FORM);
    showToast('저널 에세이가 발행되었습니다.');
  };

  const handleEditPost = (post: JournalPost) => {
    setPostForm({ ...post });
    setEditingPost(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeletePost = async (id: string) => {
    if (!window.confirm('이 저널 글을 삭제하시겠습니까?')) return;
    await archiveRepo.deleteJournalPost(id);
    await loadAll();
    showToast('저널 글이 삭제되었습니다.');
  };

  const handleInquiryStatus = async (id: string, status: InquiryStatus) => {
    await archiveRepo.updateAcquisitionStatus(id, status);
    await loadAll();
    showToast(`신청 상태가 '${status}'(으)로 변경되었습니다.`);
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!window.confirm('해당 소장 신청 내역을 삭제하시겠습니까?')) return;
    await archiveRepo.deleteAcquisitionInquiry(id);
    await loadAll();
  };

  const handleDeleteClassInquiry = async (id: string) => {
    if (!window.confirm('해당 출강·수업 문의를 삭제하시겠습니까?')) return;
    await archiveRepo.deleteClassInquiry(id);
    await loadAll();
  };

  const handleResetSeed = async () => {
    if (!window.confirm('신순애(RAUM) 초기 샘플 작품 6점과 저널 3편으로 초기화하시겠습니까?'))
      return;
    await archiveRepo.resetSeedData();
    await loadAll();
    showToast('RAUM 초기 샘플 데이터로 복원되었습니다.');
  };

  if (!unlocked) {
    return (
      <div className="bg-[#FAF9F6] text-[#141414] mx-auto max-w-md px-6 py-28">
        <div className="border-t border-b border-[#E6E4DF] py-10 space-y-6">
          <div className="flex items-center gap-3">
            <Lock className="h-4 w-4 text-[#B22222]" />
            <div>
              <p className="text-[10px] tracking-[0.24em] uppercase text-[#6B6965]">
                RAUM Curator Studio
              </p>
              <h1 className="font-serif-kr text-xl font-normal">작가 관리실 잠금</h1>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#6B6965]">
            작품 등록, Google Gemini 무료 AI 작품 분석, 저널 발행 및 소장 신청을
            관리하는 공간입니다. (초기 비밀번호: <strong className="text-[#141414]">1234</strong>)
          </p>

          <form onSubmit={handleUnlock} className="space-y-5">
            <div>
              <label className="block text-[11px] text-[#6B6965] mb-1.5">Passcode</label>
              <input
                type="password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="1234"
                autoFocus
                className="w-full border-b border-[#E6E4DF] bg-transparent py-2.5 text-sm focus:border-[#141414] focus:outline-none"
              />
            </div>
            {authError && <p className="text-xs text-[#B22222]">{authError}</p>}
            <button
              type="submit"
              className="w-full bg-[#141414] py-3 text-xs tracking-[0.2em] uppercase text-[#FAF9F6] hover:bg-[#B22222] transition-colors cursor-pointer"
            >
              Enter Studio
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] text-[#141414]">
      <div className="mx-auto max-w-6xl px-6 sm:px-10 py-12 sm:py-16 space-y-10">
        {/* Admin Header */}
        <div className="pb-6 border-b border-[#E6E4DF] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#B22222]">
              RAUM · Artist &amp; Curator Dashboard
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-light tracking-[0.06em]">
              Studio Management
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] tracking-[0.16em] uppercase">
            <button
              type="button"
              onClick={handleResetSeed}
              className="inline-flex items-center gap-1.5 text-[#6B6965] hover:text-[#141414] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              샘플 복원
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 text-[#141414] hover:text-[#B22222] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock
            </button>
          </div>
        </div>

        {/* Google AI Studio Gemini Free Tier Config Strip */}
        <div className="border border-[#E6E4DF] bg-[#121212] text-[#F5F5F2] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase text-[#9C9A95]">
              <KeyRound className="h-3.5 w-3.5 text-[#B22222]" />
              <span>Google AI Studio · Gemini Free Tier 연동</span>
              {hasEnvGeminiKey() && (
                <span className="text-[#F5F5F2]">(ENV 환경변수 감지됨)</span>
              )}
            </div>
            <p className="text-xs text-[#9C9A95] leading-relaxed">
              API 키를 입력하면 업로드한 작품 이미지에서 캘리그래피 문구(OCR), 전시 한 줄 평,
              저널 에세이 초안, 분위기(warm/calm/festive)를 무료 Gemini 비전으로 자동 생성합니다.
              키가 없어도 Mock AI + Canvas 컬러 추출이 즉시 동작합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="Gemini API Key (AIza...)"
              className="w-60 border-b border-[#333333] bg-transparent px-1 py-2 text-xs text-[#F5F5F2] placeholder:text-[#6B6965] focus:border-[#F5F5F2] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSaveGeminiKey}
              className="border border-[#F5F5F2]/35 px-4 py-2 text-[11px] tracking-[0.16em] uppercase hover:bg-[#B22222] hover:border-[#B22222] transition-colors cursor-pointer"
            >
              키 저장
            </button>
            {keySavedMsg && (
              <span className="text-[11px] text-[#9C9A95]">{keySavedMsg}</span>
            )}
          </div>
        </div>

        {toast && (
          <div className="flex items-center gap-2 border-l-2 border-[#B22222] bg-[#121212] px-4 py-3 text-xs text-[#F5F5F2]">
            <CheckCircle2 className="h-4 w-4 text-[#B22222]" />
            {toast}
          </div>
        )}

        {/* Navigation Hairline Tabs */}
        <div className="flex flex-wrap border-b border-[#E6E4DF] gap-8">
          {[
            { id: 'works' as const, label: `작품 관리 (${artworks.length})` },
            { id: 'journal' as const, label: `저널 관리 (${posts.length})` },
            {
              id: 'inquiries' as const,
              label: `소장·출강 문의 (${inquiries.length + classInquiries.length})`,
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative pb-3 text-xs tracking-[0.14em] transition-colors cursor-pointer ${
                tab === item.id
                  ? 'text-[#141414] font-medium'
                  : 'text-[#6B6965] hover:text-[#141414]'
              }`}
            >
              {item.label}
              {tab === item.id && (
                <span className="absolute left-0 right-0 -bottom-[1px] h-[1px] bg-[#B22222]" />
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: WORKS MANAGEMENT */}
        {tab === 'works' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-[#6B6965]">
                작품 이미지를 올리고 &lsquo;AI 작품 분석&rsquo;을 누르면 문구 OCR·한 줄 평·분위기가 자동 채워집니다.
              </p>
              {!editingWork && (
                <button
                  type="button"
                  onClick={() => {
                    setWorkForm(EMPTY_ARTWORK_FORM);
                    setExtractedPalette([]);
                    setAiJournalDraft('');
                    setAiNotice('');
                    setEditingWork(true);
                  }}
                  className="shrink-0 inline-flex items-center gap-2 bg-[#141414] px-5 py-2.5 text-xs tracking-[0.14em] uppercase text-[#FAF9F6] hover:bg-[#B22222] transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  새 작품 등록
                </button>
              )}
            </div>

            {editingWork && (
              <form
                onSubmit={handleSaveWork}
                className="border border-[#141414] bg-[#FAF9F6] p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E4DF]">
                  <h2 className="font-serif-kr text-lg font-normal">
                    {workForm.id ? '작품 정보 수정' : '새 수채화 캘리그래피 작품 등록'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingWork(false)}
                    className="text-xs text-[#6B6965] hover:text-[#141414] cursor-pointer"
                  >
                    닫기
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Image Upload + AI Analysis Button */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="aspect-[3/4] border border-[#E6E4DF] bg-[#121212] flex items-center justify-center p-4 overflow-hidden">
                      <img
                        src={workForm.imageUrl}
                        alt="작품 미리보기"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-2 border border-[#141414] px-4 py-2.5 text-xs text-[#141414] hover:bg-[#141414] hover:text-[#FAF9F6] transition-colors cursor-pointer">
                        <Upload className="h-3.5 w-3.5" />
                        작품 업로드
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleWorkImageUpload}
                          className="hidden"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={handleRunAIAnalysis}
                        disabled={analyzingAI}
                        className="inline-flex items-center gap-2 bg-[#B22222] px-4 py-2.5 text-xs text-[#FAF9F6] hover:bg-[#141414] transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {analyzingAI ? 'AI 분석 중...' : 'AI 작품 분석'}
                      </button>
                    </div>

                    {aiNotice && (
                      <p className="text-[11px] leading-relaxed text-[#6B6965] border-l-2 border-[#B22222] pl-3">
                        {aiNotice}
                      </p>
                    )}

                    {/* Canvas Color Extraction Swatches */}
                    <div className="border-t border-b border-[#E6E4DF] py-3.5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#6B6965]">추출 대표 컬러</span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={workForm.accentColor}
                            onChange={(e) =>
                              setWorkForm((p) => ({
                                ...p,
                                accentColor: e.target.value.toUpperCase(),
                              }))
                            }
                            className="h-5 w-7 border border-[#E6E4DF] bg-transparent cursor-pointer"
                          />
                          <span className="font-mono text-[11px]">{workForm.accentColor}</span>
                        </div>
                      </div>
                      {extractedPalette.length > 0 && (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-[#6B6965]">팔레트:</span>
                          {extractedPalette.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() =>
                                setWorkForm((p) => ({ ...p, accentColor: hex }))
                              }
                              className={`h-4 w-4 border cursor-pointer ${
                                workForm.accentColor === hex
                                  ? 'border-[#141414] scale-110'
                                  : 'border-[#E6E4DF]'
                              }`}
                              style={{ backgroundColor: hex }}
                              title={hex}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Generated Journal Essay Draft */}
                    {aiJournalDraft && (
                      <div className="border border-[#E6E4DF] bg-[#F4F2EC] p-4 space-y-3">
                        <p className="text-[10px] tracking-[0.2em] uppercase text-[#B22222]">
                          AI Generated Journal Draft
                        </p>
                        <p className="text-xs leading-relaxed text-[#141414] whitespace-pre-line line-clamp-5">
                          {aiJournalDraft}
                        </p>
                        <button
                          type="button"
                          onClick={handleSendDraftToJournal}
                          className="text-xs text-[#141414] border-b border-[#141414] hover:text-[#B22222] hover:border-[#B22222] pb-0.5 cursor-pointer"
                        >
                          이 초안으로 저널 바로 작성하기 →
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Metadata Fields */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] text-[#6B6965] mb-1">
                          작품명 <span className="text-[#B22222]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={workForm.title}
                          onChange={(e) =>
                            setWorkForm((p) => ({ ...p, title: e.target.value }))
                          }
                          placeholder="인생은 가을과 같다"
                          className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6B6965] mb-1">
                          영문 부제
                        </label>
                        <input
                          type="text"
                          value={workForm.subtitle}
                          onChange={(e) =>
                            setWorkForm((p) => ({ ...p, subtitle: e.target.value }))
                          }
                          placeholder="Autumn Sunset & Reeds"
                          className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6B6965] mb-1">
                        작품 속 캘리그래피 문구 (OCR / 직접 입력)
                      </label>
                      <textarea
                        rows={3}
                        value={workForm.calligraphyText}
                        onChange={(e) =>
                          setWorkForm((p) => ({ ...p, calligraphyText: e.target.value }))
                        }
                        className="w-full border border-[#E6E4DF] bg-transparent p-2.5 text-sm focus:border-[#141414] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6B6965] mb-1">
                        전시 한 줄 평 (oneLiner)
                      </label>
                      <input
                        type="text"
                        value={workForm.oneLiner || ''}
                        onChange={(e) =>
                          setWorkForm((p) => ({ ...p, oneLiner: e.target.value }))
                        }
                        className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:border-[#141414] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6B6965] mb-1.5">
                        분위기 스포트라이트 연출 (warm / calm / festive)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {(['warm', 'calm', 'festive'] as ArtworkMood[]).map((m) => {
                          const active = workForm.mood === m;
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setWorkForm((p) => ({ ...p, mood: m }))}
                              className={`p-3 text-left border transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#141414] bg-[#121212] text-[#F5F5F2]'
                                  : 'border-[#E6E4DF] text-[#141414] hover:border-[#141414]'
                              }`}
                            >
                              <p className="text-xs font-medium">
                                {MOOD_META[m].enLabel} · {MOOD_META[m].label}
                              </p>
                              <p
                                className={`mt-1 text-[10px] leading-snug ${
                                  active ? 'text-[#9C9A95]' : 'text-[#6B6965]'
                                }`}
                              >
                                {MOOD_META[m].warmthLabel}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#6B6965] mb-1">장르</label>
                        <select
                          value={workForm.category}
                          onChange={(e) =>
                            setWorkForm((p) => ({
                              ...p,
                              category: e.target.value as ArtworkCategory,
                            }))
                          }
                          className="w-full border border-[#E6E4DF] bg-[#FAF9F6] px-2 py-2 text-xs focus:outline-none"
                        >
                          <option value="수채캘리">수채캘리</option>
                          <option value="보태니컬">보태니컬</option>
                          <option value="먹글씨">먹글씨</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6B6965] mb-1">표구</label>
                        <select
                          value={workForm.frameStyle}
                          onChange={(e) =>
                            setWorkForm((p) => ({
                              ...p,
                              frameStyle: e.target.value as FrameStyle,
                            }))
                          }
                          className="w-full border border-[#E6E4DF] bg-[#FAF9F6] px-2 py-2 text-xs focus:outline-none"
                        >
                          <option value="wood">원목 액자</option>
                          <option value="scroll">족자</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6B6965] mb-1">연도</label>
                        <input
                          type="text"
                          value={workForm.year}
                          onChange={(e) =>
                            setWorkForm((p) => ({ ...p, year: e.target.value }))
                          }
                          className="w-full border border-[#E6E4DF] px-2 py-2 text-xs focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6B6965] mb-1">상태</label>
                        <select
                          value={workForm.status}
                          onChange={(e) =>
                            setWorkForm((p) => ({
                              ...p,
                              status: e.target.value as ArtworkStatus,
                            }))
                          }
                          className="w-full border border-[#E6E4DF] bg-[#FAF9F6] px-2 py-2 text-xs focus:outline-none"
                        >
                          <option value="available">Available</option>
                          <option value="sold">Sold Out</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#6B6965] mb-1">크기</label>
                        <input
                          type="text"
                          value={workForm.dimensions}
                          onChange={(e) =>
                            setWorkForm((p) => ({ ...p, dimensions: e.target.value }))
                          }
                          className="w-full border border-[#E6E4DF] px-2.5 py-2 text-xs focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6B6965] mb-1">재료</label>
                        <input
                          type="text"
                          value={workForm.medium}
                          onChange={(e) =>
                            setWorkForm((p) => ({ ...p, medium: e.target.value }))
                          }
                          className="w-full border border-[#E6E4DF] px-2.5 py-2 text-xs focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6B6965] mb-1">가격 (원)</label>
                        <input
                          type="number"
                          min={0}
                          step={10000}
                          value={workForm.price}
                          onChange={(e) =>
                            setWorkForm((p) => ({
                              ...p,
                              price: Number(e.target.value) || 0,
                            }))
                          }
                          className="w-full border border-[#E6E4DF] px-2.5 py-2 text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6B6965] mb-1">큐레이터 해설</label>
                      <textarea
                        rows={3}
                        value={workForm.description}
                        onChange={(e) =>
                          setWorkForm((p) => ({ ...p, description: e.target.value }))
                        }
                        className="w-full border border-[#E6E4DF] bg-transparent p-2.5 text-sm focus:border-[#141414] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap gap-6 text-xs pt-1">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={workForm.featured}
                          onChange={(e) =>
                            setWorkForm((p) => ({ ...p, featured: e.target.checked }))
                          }
                          className="accent-[#141414]"
                        />
                        Home 대표작(Selected Works) 노출
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={workForm.isHero}
                          onChange={(e) =>
                            setWorkForm((p) => ({ ...p, isHero: e.target.checked }))
                          }
                          className="accent-[#B22222]"
                        />
                        Home 3D 히어로 작품 지정
                      </label>
                    </div>

                    <div className="pt-4 border-t border-[#E6E4DF] flex justify-end gap-4">
                      <button
                        type="button"
                        onClick={() => setEditingWork(false)}
                        className="px-4 py-2.5 text-xs text-[#6B6965] cursor-pointer"
                      >
                        취소
                      </button>
                      <button
                        type="submit"
                        className="bg-[#141414] px-7 py-2.5 text-xs tracking-[0.16em] uppercase text-[#FAF9F6] hover:bg-[#B22222] transition-colors cursor-pointer"
                      >
                        Save Artwork
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* Works Hairline List */}
            <div className="border-t border-b border-[#E6E4DF] divide-y divide-[#E6E4DF]">
              {artworks.map((work) => (
                <div
                  key={work.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={work.imageUrl}
                      alt={work.title}
                      className="h-16 w-12 object-contain bg-[#F3F1EC] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{ backgroundColor: work.accentColor }}
                        />
                        <p className="font-serif-kr text-sm font-medium truncate">
                          {work.title}
                        </p>
                        {work.isHero && (
                          <span className="text-[10px] tracking-[0.18em] uppercase text-[#B22222]">
                            HERO
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#6B6965]">
                        {work.category} · {MOOD_META[work.mood].enLabel} ·{' '}
                        {formatKrw(work.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleWorkStatus(work.id)}
                      className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                        work.status === 'available'
                          ? 'border-[#141414] text-[#141414] hover:border-[#B22222]'
                          : 'border-[#E6E4DF] text-[#6B6965] hover:border-[#141414]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          work.status === 'available' ? 'bg-[#B22222]' : 'bg-[#9C9A95]'
                        }`}
                      />
                      {work.status === 'available' ? 'Available' : 'Sold Out'}
                    </button>

                    <Link
                      to={`/works/${work.id}`}
                      className="p-2 text-[#6B6965] hover:text-[#141414]"
                      title="상세 보기"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleEditWork(work)}
                      className="p-2 text-[#6B6965] hover:text-[#141414] cursor-pointer"
                      title="수정"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWork(work.id)}
                      className="p-2 text-[#6B6965] hover:text-[#B22222] cursor-pointer"
                      title="삭제"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: JOURNAL MANAGEMENT */}
        {tab === 'journal' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#6B6965]">
                수업 일상, 작업 노트, 전시 기록을 작성하고 관리합니다.
              </p>
              {!editingPost && (
                <button
                  type="button"
                  onClick={() => {
                    setPostForm(EMPTY_JOURNAL_FORM);
                    setEditingPost(true);
                  }}
                  className="inline-flex items-center gap-2 bg-[#141414] px-5 py-2.5 text-xs tracking-[0.14em] uppercase text-[#FAF9F6] hover:bg-[#B22222] transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  새 저널 작성
                </button>
              )}
            </div>

            {editingPost && (
              <form
                onSubmit={handleSavePost}
                className="border border-[#141414] p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E4DF]">
                  <h2 className="font-serif-kr text-lg font-normal">
                    {postForm.id ? '저널 글 수정' : '새 저널 글 작성'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingPost(false)}
                    className="text-xs text-[#6B6965] hover:text-[#141414] cursor-pointer"
                  >
                    닫기
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-[#6B6965] mb-1">
                      제목 <span className="text-[#B22222]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={postForm.title}
                      onChange={(e) =>
                        setPostForm((p) => ({ ...p, title: e.target.value }))
                      }
                      className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:border-[#141414] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B6965] mb-1">카테고리</label>
                    <select
                      value={postForm.category}
                      onChange={(e) =>
                        setPostForm((p) => ({
                          ...p,
                          category: e.target.value as JournalCategory,
                        }))
                      }
                      className="w-full border border-[#E6E4DF] bg-[#FAF9F6] px-2.5 py-2 text-sm focus:outline-none"
                    >
                      <option value="작업 노트">작업 노트</option>
                      <option value="수업 일상">수업 일상</option>
                      <option value="전시 기록">전시 기록</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-[11px] text-[#6B6965] mb-1">요약</label>
                    <input
                      type="text"
                      value={postForm.excerpt}
                      onChange={(e) =>
                        setPostForm((p) => ({ ...p, excerpt: e.target.value }))
                      }
                      className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:border-[#141414] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <label className="block text-[11px] text-[#6B6965] mb-1">읽기 시간</label>
                      <input
                        type="text"
                        value={postForm.readTime}
                        onChange={(e) =>
                          setPostForm((p) => ({ ...p, readTime: e.target.value }))
                        }
                        className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:outline-none"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 border border-[#E6E4DF] px-3 py-2 text-xs hover:border-[#141414] cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      커버 업로드
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePostImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#6B6965] mb-1">본문</label>
                  <textarea
                    rows={8}
                    value={postForm.content}
                    onChange={(e) =>
                      setPostForm((p) => ({ ...p, content: e.target.value }))
                    }
                    className="w-full border border-[#E6E4DF] bg-transparent p-3 text-sm leading-relaxed focus:border-[#141414] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-4 pt-2 border-t border-[#E6E4DF]">
                  <button
                    type="button"
                    onClick={() => setEditingPost(false)}
                    className="px-4 py-2.5 text-xs text-[#6B6965] cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="bg-[#141414] px-7 py-2.5 text-xs tracking-[0.16em] uppercase text-[#FAF9F6] hover:bg-[#B22222] transition-colors cursor-pointer"
                  >
                    Publish Essay
                  </button>
                </div>
              </form>
            )}

            <div className="border-t border-b border-[#E6E4DF] divide-y divide-[#E6E4DF]">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="h-14 w-20 object-cover bg-[#EFECE5] shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] tracking-[0.18em] uppercase text-[#B22222]">
                        {post.category}
                      </span>
                      <p className="font-serif-kr text-sm font-medium truncate">
                        {post.title}
                      </p>
                      <p className="text-xs text-[#6B6965]">
                        {formatDateKr(post.publishedAt)} · {post.readTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      to={`/journal/${post.id}`}
                      className="p-2 text-[#6B6965] hover:text-[#141414]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleEditPost(post)}
                      className="p-2 text-[#6B6965] hover:text-[#141414] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="p-2 text-[#6B6965] hover:text-[#B22222] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: INQUIRIES */}
        {tab === 'inquiries' && (
          <div className="space-y-12">
            <section className="space-y-4">
              <h2 className="font-serif-kr text-lg font-normal">
                소장 신청 (계좌이체 문의) 목록 ({inquiries.length})
              </h2>

              {inquiries.length === 0 ? (
                <div className="border-t border-b border-[#E6E4DF] py-10 text-center text-xs text-[#6B6965]">
                  접수된 소장 신청 내역이 없습니다.
                </div>
              ) : (
                <div className="border-t border-b border-[#E6E4DF] divide-y divide-[#E6E4DF]">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="py-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <span className="text-[11px] text-[#6B6965]">
                            {formatDateKr(inq.createdAt)}
                          </span>
                          <h3 className="font-serif-kr text-base font-normal">
                            {inq.artworkTitle}{' '}
                            <span className="font-display text-base text-[#B22222]">
                              ({formatKrw(inq.artworkPrice)})
                            </span>
                          </h3>
                        </div>

                        <div className="flex items-center gap-3">
                          <select
                            value={inq.status}
                            onChange={(e) =>
                              handleInquiryStatus(inq.id, e.target.value as InquiryStatus)
                            }
                            className="border border-[#E6E4DF] bg-[#FAF9F6] px-3 py-1.5 text-xs focus:outline-none cursor-pointer"
                          >
                            <option value="입금대기">입금대기</option>
                            <option value="입금확인">입금확인</option>
                            <option value="배송완료">배송완료</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleDeleteInquiry(inq.id)}
                            className="p-1.5 text-[#6B6965] hover:text-[#B22222] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-[#6B6965]">
                        <p>
                          신청인:{' '}
                          <strong className="text-[#141414] font-medium">
                            {inq.applicantName}
                          </strong>{' '}
                          ({inq.phone})
                        </p>
                        <p>
                          입금자명:{' '}
                          <strong className="text-[#141414] font-medium">
                            {inq.depositorName}
                          </strong>
                        </p>
                        <p className="sm:col-span-3">배송지: {inq.address}</p>
                        {inq.memo && (
                          <p className="sm:col-span-3 text-[#141414]/80">메모: {inq.memo}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="font-serif-kr text-lg font-normal">
                출강·수업 및 의뢰 문의 ({classInquiries.length})
              </h2>

              {classInquiries.length === 0 ? (
                <div className="border-t border-b border-[#E6E4DF] py-10 text-center text-xs text-[#6B6965]">
                  접수된 출강·수업 문의가 없습니다.
                </div>
              ) : (
                <div className="border-t border-b border-[#E6E4DF] divide-y divide-[#E6E4DF]">
                  {classInquiries.map((item) => (
                    <div key={item.id} className="py-5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 text-xs">
                          <span className="text-[#B22222]">{item.inquiryType}</span>
                          <span className="font-medium text-[#141414]">{item.name}</span>
                          <span className="text-[#6B6965]">{formatDateKr(item.createdAt)}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteClassInquiry(item.id)}
                          className="p-1.5 text-[#6B6965] hover:text-[#B22222] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[#6B6965]">연락처: {item.contact}</p>
                      <p className="text-sm text-[#141414] leading-relaxed">{item.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
