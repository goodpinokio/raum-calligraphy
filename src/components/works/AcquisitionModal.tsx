import { useState, type FormEvent } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { archiveRepo, BANK_INFO, type Artwork } from '../../services/storage';
import { formatKrw } from '../../utils/format';

interface AcquisitionModalProps {
  artwork: Artwork;
  onClose: () => void;
}

export function AcquisitionModal({ artwork, onClose }: AcquisitionModalProps) {
  const [applicantName, setApplicantName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [depositorName, setDepositorName] = useState('');
  const [memo, setMemo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !phone.trim() || !address.trim() || !depositorName.trim()) {
      setError('성함, 연락처, 배송지, 입금자명을 모두 입력해 주세요.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await archiveRepo.createAcquisitionInquiry({
        artworkId: artwork.id,
        artworkTitle: artwork.title,
        artworkPrice: artwork.price,
        applicantName: applicantName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        depositorName: depositorName.trim(),
        memo: memo.trim() || undefined,
      });
      setSubmitted(true);
    } catch {
      setError('신청 저장 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(BANK_INFO.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.createElement('input');
      input.value = BANK_INFO.accountNumber;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/75 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="acquisition-modal-title"
    >
      <div className="w-full max-w-lg border border-[#E6E4DF] bg-[#FAF9F6] text-[#141414]">
        <div className="flex items-start justify-between border-b border-[#E6E4DF] px-7 py-6">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.24em] text-[#6B6965]">
              Private Acquisition
            </p>
            <h2 id="acquisition-modal-title" className="mt-1 font-serif-kr text-xl font-normal">
              {submitted ? '소장 신청이 접수되었습니다' : '작품 소장 신청하기'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1 text-[#6B6965] hover:text-[#141414] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Artwork Line */}
        <div className="flex items-center gap-4 border-b border-[#E6E4DF] px-7 py-4">
          <img
            src={artwork.imageUrl}
            alt={artwork.title}
            className="h-16 w-14 object-contain bg-[#FAF7F0] border border-[#E6E4DF]"
          />
          <div className="min-w-0 flex-1">
            <p className="font-serif-kr text-sm font-medium truncate">{artwork.title}</p>
            <p className="mt-0.5 text-xs text-[#6B6965]">
              {artwork.dimensions} · {artwork.frameStyle === 'wood' ? '원목 액자' : '족자'}
            </p>
          </div>
          <p className="font-display text-lg text-[#141414]">{formatKrw(artwork.price)}</p>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="px-7 py-6 space-y-4">
            <p className="text-xs leading-relaxed text-[#6B6965]">
              원화 작품의 안전한 포장 및 보증서 발행을 위해 신청 후 무통장 계좌이체로
              진행됩니다. 아래 정보를 입력하시면 입금 계좌가 즉시 안내됩니다.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] text-[#6B6965] mb-1.5">
                  성함 <span className="text-[#B22222]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="홍길동"
                  className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:border-[#141414] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#6B6965] mb-1.5">
                  연락처 <span className="text-[#B22222]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010-0000-0000"
                  className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:border-[#141414] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#6B6965] mb-1.5">
                배송지 주소 <span className="text-[#B22222]">*</span>
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="도로명 주소 및 상세 주소"
                className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#6B6965] mb-1.5">
                입금자명 <span className="text-[#B22222]">*</span>
              </label>
              <input
                type="text"
                required
                value={depositorName}
                onChange={(e) => setDepositorName(e.target.value)}
                placeholder="실제 입금하시는 분 성함"
                className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#6B6965] mb-1.5">요청 사항 (선택)</label>
              <input
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="희망 배송일 또는 설치 메모"
                className="w-full border-b border-[#E6E4DF] bg-transparent py-2 text-sm focus:border-[#141414] focus:outline-none"
              />
            </div>

            {error && <p className="text-xs text-[#B22222]">{error}</p>}

            <div className="pt-4 flex items-center justify-end gap-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs text-[#6B6965] hover:text-[#141414] cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#141414] px-7 py-3 text-xs tracking-[0.16em] text-[#FAF9F6] hover:bg-[#B22222] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? '접수 중...' : '소장 신청 접수'}
              </button>
            </div>
          </form>
        ) : (
          <div className="px-7 py-7 space-y-6">
            <p className="text-xs leading-[1.85] text-[#6B6965]">
              <strong className="text-[#141414] font-medium">{applicantName}</strong>님의 소장
              신청이 기록되었습니다. 아래 계좌로{' '}
              <strong className="text-[#141414] font-medium">{formatKrw(artwork.price)}</strong>
              을 입금해 주시면, 작가 확인 후 안전 맞춤 포장하여 발송해 드립니다.
            </p>

            <div className="border-t border-b border-[#E6E4DF] py-5 space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-[#6B6965]">은행 / 예금주</span>
                <span className="text-[#141414]">
                  {BANK_INFO.bankName} · {BANK_INFO.accountHolder}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#6B6965]">입금자명</span>
                <span className="text-[#141414]">{depositorName}</span>
              </div>
              <div className="pt-3 border-t border-[#E6E4DF] flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] tracking-[0.18em] uppercase text-[#6B6965]">
                    Account Number
                  </p>
                  <p className="mt-1 font-display text-2xl tracking-wider text-[#141414]">
                    {BANK_INFO.accountNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="inline-flex items-center gap-1.5 border border-[#141414] px-4 py-2 text-xs text-[#141414] hover:bg-[#141414] hover:text-[#FAF9F6] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#B22222]" />
                      복사됨
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      계좌번호 복사
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="border border-[#141414] px-6 py-2.5 text-xs tracking-[0.14em] text-[#141414] hover:bg-[#141414] hover:text-[#FAF9F6] transition-colors cursor-pointer"
              >
                전시실로 돌아가기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
