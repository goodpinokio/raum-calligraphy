import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { RedSealStamp } from '../components/common/RedSealStamp';
import { useSiteSettings } from '../context/useSiteSettings';

const EXHIBITIONS = [
  { year: '2026', title: '제4회 개인전 《짧지만 다채로운 계절》', venue: '갤러리 라움 스페이스' },
  { year: '2025', title: '수채·캘리그래피 초대전 《빛과 먹의 경계》', venue: '서울시립 미술아카이브 기획실' },
  { year: '2024', title: '제3회 개인전 《평온의 화관》', venue: '인사동 갤러리 마루' },
  { year: '2023', title: '현대 필묵 & 보태니컬 아트 교류전', venue: '대구 문화예술회관' },
  { year: '2022', title: '제2회 개인전 《여백이 머무는 시간》', venue: '북촌 한옥 갤러리' },
];

export function AboutPage() {
  const { settings } = useSiteSettings();
  return (
    <div className="bg-[#FAF9F6] text-[#141414]">
      {/* Dark Opening Portrait Band */}
      <section className="bg-[#121212] text-[#F5F5F2] border-b border-[#262626]">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 flex flex-col items-start space-y-6">
              <RedSealStamp size={62} />
              <div>
                <p className="font-display text-4xl sm:text-5xl font-light tracking-[0.14em]">
                  SHIN SOON-AE
                </p>
                <p className="mt-2 font-serif-kr text-lg text-[#9C9A95]">
                  {settings.brandSubtext} · {settings.classGuide}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6 lg:border-l lg:border-[#262626] lg:pl-12">
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#9C9A95]">
                Artist Statement
              </p>
              <h1 className="font-serif-kr text-2xl sm:text-3xl font-light leading-[1.5]">
                수채의 따뜻한 빛깔 위에
                <br />
                삶을 지탱하는 한 줄의 먹글씨를 얹습니다.
              </h1>
              <p className="text-sm leading-[1.95] text-[#9C9A95]">
                라움(RAUM)은 독일어로 &lsquo;공간&rsquo;과 &lsquo;여백&rsquo;을 뜻합니다.
                작가 신순애는 노을빛 오렌지와 골드, 사계절의 보태니컬 리스처럼
                다정한 수채화 색감 위에 힘 있고 진솔한 한글 먹글씨와 붉은 낙관을
                결합해, 공간에 온기를 불어넣는 작업을 이어가고 있습니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Biography & Practice */}
      <section className="mx-auto max-w-6xl px-6 sm:px-10 py-20 sm:py-24 border-b border-[#E6E4DF]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-2">
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#6B6965]">
              01 · Practice
            </p>
            <h2 className="font-display text-3xl font-light">Artistic Language</h2>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-10 text-sm leading-[1.9] text-[#141414]/85">
            <div className="space-y-3 border-t border-[#E6E4DF] pt-5">
              <h3 className="font-serif-kr text-base font-medium">수채 번짐과 먹의 공존</h3>
              <p className="text-xs sm:text-sm text-[#6B6965] leading-[1.9]">
                아르쉬 코튼지 위에 물과 안료가 자유롭게 섞이는 수채화 기법과, 벼루에
                갈아낸 송연묵의 강한 필압을 결합해 부드러움과 단단함이 공존하는
                화면을 완성합니다.
              </p>
            </div>
            <div className="space-y-3 border-t border-[#E6E4DF] pt-5">
              <h3 className="font-serif-kr text-base font-medium">일상을 위로하는 강연과 수업</h3>
              <p className="text-xs sm:text-sm text-[#6B6965] leading-[1.9]">
                아틀리에 정규반·원데이 클래스와 더불어 공공기관·기업 워크숍을 통해
                수강생 스스로 자신의 문장과 색을 찾아가는 치유의 필묵 수업을
                진행하고 있습니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Exhibition History */}
      <section className="mx-auto max-w-6xl px-6 sm:px-10 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#6B6965]">
              02 · Chronology
            </p>
            <h2 className="font-display text-3xl font-light">Selected Exhibitions</h2>
            <div className="pt-4">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-[#141414] hover:text-[#B22222] border-b border-[#E6E4DF] hover:border-[#B22222] pb-1 transition-colors"
              >
                Class &amp; Commission Inquiry
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E6E4DF] border-t border-b border-[#E6E4DF]">
            {EXHIBITIONS.map((item) => (
              <div
                key={item.title}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-baseline gap-6">
                  <span className="font-display text-xl text-[#B22222] shrink-0">
                    {item.year}
                  </span>
                  <span className="font-serif-kr text-sm sm:text-base text-[#141414]">
                    {item.title}
                  </span>
                </div>
                <span className="text-xs text-[#6B6965] sm:text-right">{item.venue}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
