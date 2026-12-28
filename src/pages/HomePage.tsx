import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { archiveRepo, type Artwork, type JournalPost } from '../services/storage';
import { HeroFrame3D } from '../components/viewer/HeroFrame3D';
import { StatusBadge } from '../components/common/StatusBadge';
import { RedSealStamp } from '../components/common/RedSealStamp';
import { formatDateKr, formatKrw } from '../utils/format';
import { useSiteSettings } from '../context/useSiteSettings';

export function HomePage() {
  const { settings } = useSiteSettings();
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [posts, setPosts] = useState<JournalPost[]>([]);

  useEffect(() => {
    Promise.all([archiveRepo.getArtworks(), archiveRepo.getJournalPosts()]).then(
      ([works, journal]) => {
        setArtworks(works);
        setPosts(journal);
      }
    );
  }, []);

  const heroWork = artworks.find((w) => w.isHero) || artworks[0];
  const featuredWorks = artworks.filter((w) => w.featured).slice(0, 4);
  const latestPosts = posts.slice(0, 2);

  return (
    <div>
      {/* 1. DARK GALLERY HERO (#121212) */}
      <section className="bg-[#121212] text-[#F5F5F2] border-b border-[#262626] overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Editorial Serif Typography Overlay */}
            <div className="lg:col-span-6 order-2 lg:order-1 space-y-8">
              <div className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B22222]" />
                <span className="font-display italic text-sm tracking-[0.16em] text-[#9C9A95]">
                  Watercolor Calligraphy Archive — Shin Soon-ae
                </span>
              </div>

              <div className="space-y-4">
                <p className="font-display text-5xl sm:text-6xl lg:text-7xl font-light tracking-[0.18em] text-[#F5F5F2]">
                  {settings.brandName}
                </p>
                <h1 className="font-serif-kr text-2xl sm:text-3xl lg:text-[34px] font-light leading-[1.45] text-[#F5F5F2]">
                  짧지만 다채로운 계절의 기록
                </h1>
              </div>

              <p className="text-xs sm:text-sm leading-[1.9] text-[#9C9A95] max-w-md">
                {settings.artistBio}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-7">
                <Link
                  to="/works"
                  className="group inline-flex items-center gap-3 border border-[#F5F5F2]/35 px-7 py-3.5 text-[11px] tracking-[0.24em] uppercase text-[#F5F5F2] hover:border-[#B22222] hover:bg-[#B22222] transition-colors"
                >
                  <span>Enter Archive</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>

                {heroWork && (
                  <Link
                    to={`/works/${heroWork.id}`}
                    className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-[#9C9A95] hover:text-[#F5F5F2] border-b border-transparent hover:border-[#B22222] pb-1 transition-colors"
                  >
                    <span>Plate 01 · {heroWork.title}</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Spotlighted 3D Floating Frame */}
            <div className="lg:col-span-6 order-1 lg:order-2">
              {heroWork && (
                <Link to={`/works/${heroWork.id}`} className="block">
                  <HeroFrame3D
                    imageUrl={heroWork.imageUrl}
                    title={heroWork.title}
                    mood={heroWork.mood}
                    darkBackground
                  />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. OFF-WHITE ASYMMETRIC MAGAZINE GRID (FEATURED 4 WORKS) */}
      <section className="bg-[#FAF9F6] text-[#141414] border-b border-[#E6E4DF]">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 py-20 sm:py-28">
          {/* Editorial Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-[#E6E4DF]">
            <div>
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#6B6965]">
                Curated Plates · 01 — 04
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl font-light tracking-[0.06em] text-[#141414]">
                Selected Works
              </h2>
            </div>
            <Link
              to="/works"
              className="inline-flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-[#141414] hover:text-[#B22222] transition-colors pb-1 border-b border-[#E6E4DF] hover:border-[#B22222]"
            >
              View All Archive
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Asymmetric 2-Column Editorial Gallery (Zero Cards, Pure Whitespace) */}
          <div className="mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-12 gap-x-14 gap-y-20 items-start">
            {featuredWorks.map((work, idx) => {
              const isRight = idx % 2 === 1;
              return (
                <Link
                  key={work.id}
                  to={`/works/${work.id}`}
                  className={`group block md:col-span-6 ${isRight ? 'md:mt-24' : ''}`}
                >
                  <div className="overflow-hidden bg-[#F3F1EC]">
                    <img
                      src={work.imageUrl}
                      alt={work.title}
                      className="w-full h-auto object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    />
                  </div>

                  {/* Museum Hairline Caption */}
                  <div className="mt-5 pt-4 border-t border-[#E6E4DF] flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-display text-lg text-[#6B6965]">
                          0{idx + 1}
                        </span>
                        <h3 className="font-serif-kr text-base sm:text-lg font-normal text-[#141414] group-hover:text-[#B22222] transition-colors">
                          {work.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[#6B6965]">
                        {work.year} · {work.dimensions} · {work.category}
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
        </div>
      </section>

      {/* 3. DARK EXHIBITION STATEMENT INTERLUDE */}
      <section className="bg-[#121212] text-[#F5F5F2] border-b border-[#262626]">
        <div className="mx-auto max-w-5xl px-6 sm:px-10 py-20 sm:py-24 text-center space-y-7">
          <div className="flex justify-center">
            <RedSealStamp size={40} />
          </div>
          <blockquote className="font-serif-kr text-xl sm:text-3xl font-light leading-[1.65] text-[#F5F5F2]">
            &ldquo;색이 종이에 스미는 기다림 끝에 먹의 호흡을 얹어,
            <br className="hidden sm:inline" /> 삶의 한 계절을 문장으로 남깁니다.&rdquo;
          </blockquote>
          <p className="font-display italic text-sm tracking-[0.2em] text-[#9C9A95]">
            Shin Soon-ae · Atelier RAUM
          </p>
        </div>
      </section>

      {/* 4. OFF-WHITE LATEST JOURNAL (2 ESSAYS) */}
      <section className="bg-[#FAF9F6] text-[#141414]">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 py-20 sm:py-28">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-[#E6E4DF]">
            <div>
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#6B6965]">
                Notes &amp; Atelier Essays
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl font-light tracking-[0.06em]">
                Latest Journal
              </h2>
            </div>
            <Link
              to="/journal"
              className="inline-flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-[#141414] hover:text-[#B22222] transition-colors pb-1 border-b border-[#E6E4DF] hover:border-[#B22222]"
            >
              Read All Essays
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E6E4DF]">
            {latestPosts.map((post, idx) => (
              <Link
                key={post.id}
                to={`/journal/${post.id}`}
                className={`group block py-8 md:py-2 ${
                  idx === 0 ? 'md:pr-12' : 'md:pl-12'
                }`}
              >
                <div className="flex items-baseline justify-between gap-4 mb-6">
                  <span className="font-display text-4xl font-light text-[#6B6965]">
                    0{idx + 1}
                  </span>
                  <span className="text-[10px] tracking-[0.22em] uppercase text-[#B22222]">
                    {post.category} · {formatDateKr(post.publishedAt)}
                  </span>
                </div>

                <div className="aspect-[16/10] overflow-hidden bg-[#EFECE5] mb-6">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </div>

                <h3 className="font-serif-kr text-xl sm:text-2xl font-normal leading-snug text-[#141414] group-hover:text-[#B22222] transition-colors">
                  {post.title}
                </h3>
                <p className="mt-3 text-xs sm:text-sm leading-[1.85] text-[#6B6965] line-clamp-2">
                  {post.excerpt}
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-[#141414] border-b border-transparent group-hover:border-[#B22222] pb-0.5 transition-colors">
                  Read Essay <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
