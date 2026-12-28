import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Maximize } from 'lucide-react';
import { archiveRepo, type Artwork } from '../services/storage';
import { useSiteSettings } from '../context/useSiteSettings';
import { ArtworkViewer2D } from '../components/viewer/ArtworkViewer2D';
import { MoodStage } from '../components/viewer/MoodStage';
import { StatusBadge } from '../components/common/StatusBadge';
import { RedSealStamp } from '../components/common/RedSealStamp';
import { AcquisitionModal } from '../components/works/AcquisitionModal';
import { formatKrw, MOOD_META } from '../utils/format';

const ArtworkViewer3D = lazy(() =>
  import('../components/viewer/ArtworkViewer3D').then((m) => ({
    default: m.ArtworkViewer3D,
  }))
);

type ViewMode = '2d' | '3d';

export function WorkDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { settings, openExhibition } = useSiteSettings();
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('2d');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    archiveRepo.getArtworks().then((list) => {
      if (cancelled) return;
      setArtworks(list);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const currentIndex = artworks.findIndex((w) => w.id === id);
  const artwork = currentIndex >= 0 ? artworks[currentIndex] : undefined;
  const prevWork = currentIndex > 0 ? artworks[currentIndex - 1] : undefined;
  const nextWork =
    currentIndex >= 0 && currentIndex < artworks.length - 1
      ? artworks[currentIndex + 1]
      : undefined;

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-28 text-center text-xs tracking-[0.2em] uppercase text-[#6B6965]">
        Loading Exhibition Plate...
      </div>
    );
  }

  if (!artwork) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-28 text-center space-y-5">
        <p className="font-serif-kr text-xl">요청하신 작품을 찾을 수 없습니다.</p>
        <Link
          to="/works"
          className="inline-flex items-center gap-2 border border-[#141414] px-5 py-2.5 text-xs tracking-[0.18em] uppercase"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Archive
        </Link>
      </div>
    );
  }

  const moodMeta = MOOD_META[artwork.mood];

  return (
    <div>
      {/* 1. DARK GALLERY VIEWER STAGE WITH MOOD SPOTLIGHT */}
      <section className="relative bg-[#121212] text-[#F5F5F2] overflow-hidden border-b border-[#262626]">
        {/* Mood-Calibrated Ambient Spotlight */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[540px] w-[720px] rounded-full mood-spotlight blur-3xl"
          style={{
            background: `radial-gradient(circle, ${moodMeta.spotlightTint} 0%, transparent 70%)`,
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-10 py-8 sm:py-12">
          {/* Top Viewer Navigation & Mode Switch */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#262626]">
            <Link
              to="/works"
              className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-[#9C9A95] hover:text-[#F5F5F2] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Archive
            </Link>

            {/* [2D 원작 확대] | [3D 액자 감상] Toggle Tabs */}
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setViewMode('2d')}
                className={`relative pb-1.5 text-xs tracking-[0.16em] transition-colors cursor-pointer ${
                  viewMode === '2d'
                    ? 'text-[#F5F5F2] font-medium'
                    : 'text-[#9C9A95] hover:text-[#F5F5F2]'
                }`}
              >
                2D 원작 확대
                {viewMode === '2d' && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-[#B22222]" />
                )}
              </button>

              <span className="text-[#333333]">|</span>

              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`relative pb-1.5 text-xs tracking-[0.16em] transition-colors cursor-pointer ${
                  viewMode === '3d'
                    ? 'text-[#F5F5F2] font-medium'
                    : 'text-[#9C9A95] hover:text-[#F5F5F2]'
                }`}
              >
                3D 액자 감상
                {viewMode === '3d' && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-[#B22222]" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => openExhibition(artwork.id)}
                className="inline-flex items-center gap-1.5 border border-[#333333] px-3 py-1 text-[10px] tracking-[0.14em] text-[#F5F5F2] hover:border-[#B22222] hover:text-[#B22222] transition-colors cursor-pointer"
              >
                <Maximize className="h-3 w-3" />
                전시관 모드
              </button>
              <StatusBadge status={artwork.status} dark />
            </div>
          </div>

          <div className="pt-4">
            {viewMode === '2d' ? (
              <ArtworkViewer2D
                imageUrl={artwork.imageUrl}
                videoUrl={artwork.videoUrl}
                title={artwork.title}
                mood={artwork.mood}
              />
            ) : (
              <Suspense
                fallback={
                  <div className="h-[460px] sm:h-[600px] flex flex-col items-center justify-center p-6">
                    <img
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      className="max-h-[340px] object-contain opacity-80"
                    />
                    <p className="mt-4 text-[11px] tracking-[0.2em] uppercase text-[#9C9A95]">
                      Loading 3D Museum Frame...
                    </p>
                  </div>
                }
              >
                <ArtworkViewer3D
                  key={artwork.id}
                  imageUrl={artwork.imageUrl}
                  title={artwork.title}
                  frameStyle={artwork.frameStyle}
                  mood={artwork.mood}
                  accentColor={artwork.accentColor}
                />
              </Suspense>
            )}
          </div>
        </div>
      </section>

      {/* 2. OFF-WHITE MUSEUM PLACARD & SEAL CAPTION (#FAF9F6) */}
      <section className="bg-[#FAF9F6] text-[#141414]">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Column: Title, Mood Transcription, Curatorial Note */}
            <div className="lg:col-span-7 space-y-10">
              <div className="space-y-3">
                <p className="font-display italic text-sm tracking-[0.16em] text-[#6B6965]">
                  {artwork.subtitle}
                </p>
                <h1 className="font-serif-kr text-3xl sm:text-4xl font-normal text-[#141414]">
                  {artwork.title}
                </h1>
              </div>

              <MoodStage
                mood={artwork.mood}
                calligraphyText={artwork.calligraphyText}
                oneLiner={artwork.oneLiner}
              />

              <div className="space-y-3">
                <p className="text-[10px] tracking-[0.24em] uppercase text-[#6B6965]">
                  Curatorial Note
                </p>
                <p className="text-sm sm:text-[15px] leading-[1.95] text-[#141414]/85">
                  {artwork.description}
                </p>
              </div>
            </div>

            {/* Right Column: Museum Caption Placard + Red Seal + Acquisition CTA */}
            <div className="lg:col-span-5 lg:border-l lg:border-[#E6E4DF] lg:pl-12 space-y-8">
              {/* Red Seal + Artist Header */}
              <div className="flex items-center justify-between pb-6 border-b border-[#E6E4DF]">
                <div>
                  <p className="text-[10px] tracking-[0.24em] uppercase text-[#6B6965]">
                    Museum Caption
                  </p>
                  <p className="mt-1 font-serif-kr text-base font-medium">
                    작가 {settings.artistName}
                  </p>
                </div>
                <RedSealStamp size={46} />
              </div>

              {/* Clean Hairline Metadata Table */}
              <dl className="divide-y divide-[#E6E4DF] border-b border-[#E6E4DF] text-xs">
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-[#6B6965]">제작연도</dt>
                  <dd className="text-[#141414]">{artwork.year}</dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-[#6B6965]">재료 및 기법</dt>
                  <dd className="text-[#141414] text-right">{artwork.medium}</dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-[#6B6965]">작품 크기</dt>
                  <dd className="text-[#141414]">{artwork.dimensions}</dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-[#6B6965]">표구 형식</dt>
                  <dd className="text-[#141414]">
                    {artwork.frameStyle === 'wood' ? '원목 액자' : '비단 배접 족자'}
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between items-center gap-4">
                  <dt className="text-[#6B6965]">소장가</dt>
                  <dd className="font-display text-xl text-[#141414]">
                    {artwork.status === 'available'
                      ? formatKrw(artwork.price)
                      : 'Private Collection'}
                  </dd>
                </div>
              </dl>

              {artwork.status === 'available' ? (
                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="w-full bg-[#141414] py-4 px-6 text-xs tracking-[0.22em] uppercase text-[#FAF9F6] hover:bg-[#B22222] transition-colors cursor-pointer"
                  >
                    소장 신청하기
                  </button>
                  <p className="text-[11px] text-[#6B6965] text-center">
                    계좌이체 전용 · 원화 친필 보증서 및 맞춤 안전 포장 발송
                  </p>
                </div>
              ) : (
                <div className="border-t border-b border-[#E6E4DF] py-5 text-center space-y-2">
                  <p className="font-serif-kr text-sm text-[#141414]">
                    소장이 완료된 원화 작품입니다.
                  </p>
                  <Link
                    to="/contact"
                    className="inline-block text-xs text-[#6B6965] hover:text-[#B22222] border-b border-[#E6E4DF] hover:border-[#B22222] pb-0.5 transition-colors"
                  >
                    비슷한 결의 작품 의뢰 문의 →
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Prev / Next Plate Navigation */}
          <div className="mt-20 pt-8 border-t border-[#E6E4DF] grid grid-cols-2 gap-6">
            <div>
              {prevWork && (
                <Link
                  to={`/works/${prevWork.id}`}
                  className="group inline-flex flex-col items-start gap-1"
                >
                  <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#6B6965] group-hover:text-[#141414]">
                    <ArrowLeft className="h-3 w-3" /> Previous Plate
                  </span>
                  <span className="font-serif-kr text-sm text-[#141414] group-hover:text-[#B22222] transition-colors">
                    {prevWork.title}
                  </span>
                </Link>
              )}
            </div>
            <div className="text-right">
              {nextWork && (
                <Link
                  to={`/works/${nextWork.id}`}
                  className="group inline-flex flex-col items-end gap-1"
                >
                  <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#6B6965] group-hover:text-[#141414]">
                    Next Plate <ArrowRight className="h-3 w-3" />
                  </span>
                  <span className="font-serif-kr text-sm text-[#141414] group-hover:text-[#B22222] transition-colors">
                    {nextWork.title}
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {modalOpen && (
        <AcquisitionModal artwork={artwork} onClose={() => setModalOpen(false)} />
      )}
    </div>
  );
}
