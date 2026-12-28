import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { archiveRepo, type JournalCategory, type JournalPost } from '../services/storage';
import { formatDateKr } from '../utils/format';

type CatFilter = 'all' | JournalCategory;

export function JournalPage() {
  const [posts, setPosts] = useState<JournalPost[]>([]);
  const [category, setCategory] = useState<CatFilter>('all');

  useEffect(() => {
    archiveRepo.getJournalPosts().then(setPosts);
  }, []);

  const filtered = useMemo(() => {
    if (category === 'all') return posts;
    return posts.filter((p) => p.category === category);
  }, [posts, category]);

  const leadPost = filtered[0];
  const restPosts = filtered.slice(1);

  return (
    <div className="bg-[#FAF9F6] text-[#141414]">
      <div className="mx-auto max-w-6xl px-6 sm:px-10 py-14 sm:py-20">
        <div className="pb-10 border-b border-[#E6E4DF] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[10px] tracking-[0.26em] uppercase text-[#6B6965]">
              Essays &amp; Class Notes
            </p>
            <h1 className="mt-2 font-display text-4xl sm:text-6xl font-light tracking-[0.06em]">
              Journal
            </h1>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[#6B6965] max-w-sm">
            수채화 번짐을 기다리는 작업 과정, 성인 취미반·정규반 수업 풍경, 그리고
            전시 비하인드를 매거진 형식으로 기록합니다.
          </p>
        </div>

        {/* Category Hairline Filter */}
        <div className="py-6 border-b border-[#E6E4DF] flex flex-wrap gap-8">
          {(['all', '작업 노트', '수업 일상', '전시 기록'] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`relative pb-1.5 text-[11px] tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'text-[#141414] font-medium'
                    : 'text-[#6B6965] hover:text-[#141414]'
                }`}
              >
                {cat === 'all' ? 'All Essays' : cat}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-[#B22222]" />
                )}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="py-24 text-center text-sm text-[#6B6965]">
            등록된 저널 글이 없습니다.
          </div>
        ) : (
          <div className="py-14 space-y-20">
            {/* Lead Feature Spread */}
            {leadPost && (
              <Link
                to={`/journal/${leadPost.id}`}
                className="group grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pb-16 border-b border-[#E6E4DF] items-center"
              >
                <div className="lg:col-span-7 aspect-[3/2] overflow-hidden bg-[#EFECE5]">
                  <img
                    src={leadPost.coverImage}
                    alt={leadPost.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="lg:col-span-5 space-y-5">
                  <div className="flex items-center gap-3 text-[10px] tracking-[0.22em] uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B22222]" />
                    <span className="text-[#B22222]">{leadPost.category}</span>
                    <span className="text-[#6B6965]">· {formatDateKr(leadPost.publishedAt)}</span>
                  </div>
                  <h2 className="font-serif-kr text-2xl sm:text-3xl font-normal leading-snug text-[#141414] group-hover:text-[#B22222] transition-colors">
                    {leadPost.title}
                  </h2>
                  <p className="text-sm leading-[1.85] text-[#6B6965]">{leadPost.excerpt}</p>
                  <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-[#141414] border-b border-[#E6E4DF] group-hover:border-[#B22222] pb-0.5 transition-colors">
                    Read Essay <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            )}

            {/* Editorial List */}
            {restPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E6E4DF]">
                {restPosts.map((post, idx) => (
                  <Link
                    key={post.id}
                    to={`/journal/${post.id}`}
                    className={`group block py-8 md:py-2 ${
                      idx % 2 === 0 ? 'md:pr-12' : 'md:pl-12'
                    }`}
                  >
                    <div className="flex items-baseline justify-between mb-5">
                      <span className="font-display text-3xl font-light text-[#6B6965]">
                        0{idx + 2}
                      </span>
                      <span className="text-[10px] tracking-[0.2em] uppercase text-[#6B6965]">
                        <span className="text-[#B22222]">{post.category}</span> ·{' '}
                        {formatDateKr(post.publishedAt)}
                      </span>
                    </div>
                    <div className="aspect-[16/10] overflow-hidden bg-[#EFECE5] mb-6">
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                      />
                    </div>
                    <h3 className="font-serif-kr text-xl sm:text-2xl font-normal leading-snug text-[#141414] group-hover:text-[#B22222] transition-colors">
                      {post.title}
                    </h3>
                    <p className="mt-3 text-sm leading-[1.8] text-[#6B6965]">{post.excerpt}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
