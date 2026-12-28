import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { archiveRepo, type Artwork, type ArtworkStatus } from '../services/storage';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatKrw } from '../utils/format';

type StatusFilter = 'all' | ArtworkStatus;

export function WorksPage() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    archiveRepo.getArtworks().then(setArtworks);
  }, []);

  const filteredWorks = useMemo(() => {
    if (statusFilter === 'all') return artworks;
    return artworks.filter((work) => work.status === statusFilter);
  }, [artworks, statusFilter]);

  const counts = useMemo(
    () => ({
      all: artworks.length,
      available: artworks.filter((w) => w.status === 'available').length,
      sold: artworks.filter((w) => w.status === 'sold').length,
    }),
    [artworks]
  );

  return (
    <div className="bg-[#FAF9F6] text-[#141414]">
      <div className="mx-auto max-w-6xl px-6 sm:px-10 py-14 sm:py-20">
        {/* Editorial Header */}
        <div className="pb-10 border-b border-[#E6E4DF] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[10px] tracking-[0.26em] uppercase text-[#6B6965]">
              Catalogue Raisonné
            </p>
            <h1 className="mt-2 font-display text-4xl sm:text-6xl font-light tracking-[0.06em]">
              Works Archive
            </h1>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[#6B6965] max-w-sm">
            수채의 따뜻한 색감과 힘 있는 먹글씨가 어우러진 신순애 작가의 원화
            아카이브입니다. 작품을 선택해 2D 확대 및 3D 액자를 감상하세요.
          </p>
        </div>

        {/* Minimalist Hairline Tabs: All / Available / Sold */}
        <div className="py-6 border-b border-[#E6E4DF] flex flex-wrap items-center gap-8">
          {[
            { id: 'all' as const, label: 'All', count: counts.all },
            { id: 'available' as const, label: 'Available', count: counts.available },
            { id: 'sold' as const, label: 'Sold', count: counts.sold },
          ].map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`relative pb-1.5 text-[11px] tracking-[0.24em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'text-[#141414] font-medium'
                    : 'text-[#6B6965] hover:text-[#141414]'
                }`}
              >
                <span>
                  {tab.label} ({tab.count})
                </span>
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-[#B22222]" />
                )}
              </button>
            );
          })}
        </div>

        {/* 2-Column Asymmetric Museum Gallery Grid */}
        {filteredWorks.length === 0 ? (
          <div className="py-24 text-center border-b border-[#E6E4DF]">
            <p className="font-serif-kr text-base text-[#6B6965]">
              선택하신 조건의 작품이 없습니다.
            </p>
          </div>
        ) : (
          <div className="py-16 sm:py-20 grid grid-cols-1 md:grid-cols-12 gap-x-14 gap-y-20 items-start">
            {filteredWorks.map((work, idx) => {
              const isRight = idx % 2 === 1;
              return (
                <Link
                  key={work.id}
                  to={`/works/${work.id}`}
                  className={`group block md:col-span-6 ${isRight ? 'md:mt-20' : ''}`}
                >
                  <div className="overflow-hidden bg-[#F3F1EC]">
                    <img
                      src={work.imageUrl}
                      alt={work.title}
                      loading="lazy"
                      className="w-full h-auto object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E6E4DF] flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-baseline gap-3">
                        <span className="font-display text-lg text-[#6B6965]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h2 className="font-serif-kr text-lg font-normal text-[#141414] group-hover:text-[#B22222] transition-colors">
                          {work.title}
                        </h2>
                      </div>
                      <p className="text-xs text-[#6B6965]">
                        {work.year} · {work.dimensions} · {work.medium}
                      </p>
                    </div>

                    <div className="text-right shrink-0 space-y-1 pt-0.5">
                      <StatusBadge status={work.status} />
                      <p className="font-display text-base text-[#141414]">
                        {work.status === 'available' ? formatKrw(work.price) : 'Private'}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
