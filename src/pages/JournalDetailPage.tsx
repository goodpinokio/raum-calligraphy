import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { archiveRepo, type JournalPost } from '../services/storage';
import { RedSealStamp } from '../components/common/RedSealStamp';
import { formatDateKr } from '../utils/format';
import { useSiteSettings } from '../context/useSiteSettings';

export function JournalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { settings } = useSiteSettings();
  const [post, setPost] = useState<JournalPost | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    archiveRepo.getJournalPostById(id).then((found) => {
      if (cancelled) return;
      setPost(found);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-28 text-center text-xs tracking-[0.2em] uppercase text-[#6B6965]">
        Loading Essay...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-28 text-center space-y-5">
        <p className="font-serif-kr text-xl">요청하신 글을 찾을 수 없습니다.</p>
        <Link
          to="/journal"
          className="inline-flex items-center gap-2 border border-[#141414] px-5 py-2.5 text-xs tracking-[0.18em] uppercase"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Journal
        </Link>
      </div>
    );
  }

  const paragraphs = post.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="bg-[#FAF9F6] text-[#141414]">
      <div className="mx-auto max-w-3xl px-6 sm:px-10 py-14 sm:py-20">
        <div className="pb-6 border-b border-[#E6E4DF]">
          <Link
            to="/journal"
            className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-[#6B6965] hover:text-[#141414] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Journal Archive
          </Link>
        </div>

        <header className="py-10 space-y-5 border-b border-[#E6E4DF]">
          <div className="flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase">
            <span className="text-[#B22222]">{post.category}</span>
            <span className="text-[#E6E4DF]">|</span>
            <span className="text-[#6B6965]">{formatDateKr(post.publishedAt)}</span>
            <span className="text-[#E6E4DF]">|</span>
            <span className="text-[#6B6965]">{post.readTime}</span>
          </div>

          <h1 className="font-serif-kr text-3xl sm:text-4xl font-normal leading-[1.35]">
            {post.title}
          </h1>

          <p className="text-sm sm:text-base leading-[1.8] text-[#6B6965]">
            {post.excerpt}
          </p>
        </header>

        <div className="my-10 bg-[#EFECE5]">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full max-h-[460px] object-cover"
          />
        </div>

        <div className="py-4 space-y-7">
          {paragraphs.map((para, idx) => (
            <p
              key={idx}
              className="text-[15px] sm:text-base leading-[2.0] text-[#141414]/90 whitespace-pre-line"
            >
              {para}
            </p>
          ))}
        </div>

        <footer className="mt-16 pt-8 border-t border-[#E6E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <RedSealStamp size={38} />
            <div>
              <p className="font-serif-kr text-sm font-medium">작가 {settings.artistName}</p>
              <p className="text-xs text-[#6B6965]">{settings.brandSubtext}</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-[11px] tracking-[0.2em] uppercase">
            <Link to="/works" className="text-[#141414] hover:text-[#B22222] transition-colors">
              Works
            </Link>
            <Link to="/contact" className="text-[#141414] hover:text-[#B22222] transition-colors">
              Class Inquiry →
            </Link>
          </div>
        </footer>
      </div>
    </article>
  );
}
