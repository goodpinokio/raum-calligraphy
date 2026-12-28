import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { archiveRepo, type ClassInquiryType } from '../services/storage';
import { useSiteSettings } from '../context/useSiteSettings';

const CURRICULUM = [
  {
    num: '01',
    title: '수채화 캘리그래피 정규반 (8주)',
    desc: '투명 수채 조색·번짐 기법부터 먹글씨 구성, 최종 원목 액자 작품 완성까지 소수 정예로 지도합니다.',
  },
  {
    num: '02',
    title: '계절 문장 원데이 클래스',
    desc: '보태니컬 리스 또는 노을빛 배경 위에 나만의 문장을 담아 당일 액자로 완성하는 입문 워크숍입니다.',
  },
  {
    num: '03',
    title: '기업·문화기관 출강 & 브랜드 의뢰',
    desc: '임직원 힐링 특강, 문화센터 강의, 브랜드 제호·패키지 캘리그래피 및 공간 맞춤형 원화 의뢰를 진행합니다.',
  },
];

export function ContactPage() {
  const { settings } = useSiteSettings();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [inquiryType, setInquiryType] = useState<ClassInquiryType>('정규반·원데이');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await archiveRepo.createClassInquiry({
        name: name.trim(),
        contact: contact.trim(),
        inquiryType,
        message: message.trim(),
      });
      setSubmitted(true);
      setName('');
      setContact('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF9F6] text-[#141414]">
      <div className="mx-auto max-w-6xl px-6 sm:px-10 py-14 sm:py-20 space-y-20">
        {/* Header */}
        <div className="pb-10 border-b border-[#E6E4DF] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[10px] tracking-[0.26em] uppercase text-[#6B6965]">
              Atelier Classes &amp; Commissions
            </p>
            <h1 className="mt-2 font-display text-4xl sm:text-6xl font-light tracking-[0.06em]">
              Contact
            </h1>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[#6B6965] max-w-sm">
            수강 신청, 기관·기업 출강, 작품 소장 및 브랜드 캘리그래피 의뢰를
            남겨주시면 신순애 작가가 직접 확인 후 회신드립니다.
          </p>
        </div>

        {/* 3-Column Curriculum Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E6E4DF] border-b border-[#E6E4DF] pb-16">
          {CURRICULUM.map((c, idx) => (
            <div
              key={c.num}
              className={`py-6 md:py-0 space-y-3 ${
                idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'
              }`}
            >
              <span className="font-display text-2xl text-[#B22222]">{c.num}</span>
              <h2 className="font-serif-kr text-lg font-normal">{c.title}</h2>
              <p className="text-xs leading-[1.85] text-[#6B6965]">{c.desc}</p>
            </div>
          ))}
        </div>

        {/* Form & Studio Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#6B6965]">
              Studio Information
            </p>
            <h2 className="font-serif-kr text-2xl font-normal">
              {settings.brandSubtext} 아틀리에
            </h2>
            <p className="text-xs leading-relaxed text-[#6B6965]">{settings.classGuide}</p>
            <dl className="divide-y divide-[#E6E4DF] border-t border-b border-[#E6E4DF] text-xs">
              <div className="py-3.5 flex justify-between">
                <dt className="text-[#6B6965]">작가 · 강사</dt>
                <dd>{settings.artistName}</dd>
              </div>
              <div className="py-3.5 flex justify-between">
                <dt className="text-[#6B6965]">Instagram</dt>
                <dd>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B22222] underline underline-offset-4 transition-colors"
                  >
                    {settings.instagramHandle}
                  </a>
                </dd>
              </div>
              <div className="py-3.5 flex justify-between">
                <dt className="text-[#6B6965]">Email</dt>
                <dd>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="hover:text-[#B22222] transition-colors"
                  >
                    {settings.contactEmail}
                  </a>
                </dd>
              </div>
              <div className="py-3.5 flex justify-between">
                <dt className="text-[#6B6965]">Class Hours</dt>
                <dd>{settings.classHours}</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="border-t border-b border-[#E6E4DF] py-12 space-y-5">
                <div className="inline-flex h-8 w-8 items-center justify-center bg-[#B22222] text-[#FAF9F6]">
                  <Check className="h-4 w-4" />
                </div>
                <h3 className="font-serif-kr text-2xl font-normal">
                  문의가 정상적으로 접수되었습니다.
                </h3>
                <p className="text-sm text-[#6B6965] leading-relaxed">
                  남겨주신 연락처로 영업일 1~2일 이내 회신드리겠습니다.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="border border-[#141414] px-6 py-2.5 text-xs tracking-[0.16em] uppercase hover:bg-[#141414] hover:text-[#FAF9F6] transition-colors cursor-pointer"
                >
                  New Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[11px] text-[#6B6965] mb-1.5">
                      성함 또는 기관명 <span className="text-[#B22222]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="홍길동 / OO문화재단"
                      className="w-full border-b border-[#E6E4DF] bg-transparent py-2.5 text-sm focus:border-[#141414] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B6965] mb-1.5">
                      연락처 또는 이메일 <span className="text-[#B22222]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="010-0000-0000"
                      className="w-full border-b border-[#E6E4DF] bg-transparent py-2.5 text-sm focus:border-[#141414] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#6B6965] mb-2.5">문의 구분</label>
                  <div className="flex flex-wrap gap-6 border-b border-[#E6E4DF] pb-3">
                    {(['정규반·원데이', '기관·기업 출강', '작품·브랜드 의뢰'] as const).map(
                      (type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setInquiryType(type)}
                          className={`inline-flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                            inquiryType === type
                              ? 'text-[#141414] font-medium'
                              : 'text-[#6B6965] hover:text-[#141414]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              inquiryType === type ? 'bg-[#B22222]' : 'bg-[#E6E4DF]'
                            }`}
                          />
                          {type}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#6B6965] mb-1.5">
                    문의 내용 <span className="text-[#B22222]">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="희망 일정, 수강 인원, 출강 장소 또는 의뢰 원하시는 문구와 크기를 적어주세요."
                    className="w-full border-b border-[#E6E4DF] bg-transparent py-2.5 text-sm focus:border-[#141414] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#141414] px-8 py-3.5 text-xs tracking-[0.22em] uppercase text-[#FAF9F6] hover:bg-[#B22222] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? '전송 중...' : 'Send Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
