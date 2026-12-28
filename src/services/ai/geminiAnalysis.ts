import type { ArtworkMood } from '../storage/types';
import { extractAccentColorFromImage } from '../../utils/colorExtractor';

const GEMINI_KEY_STORAGE = 'raum_gemini_api_key';

export interface ArtworkAIAnalysisResult {
  calligraphyText: string;
  oneLiner: string;
  journalDraft: string;
  recommendedMood: ArtworkMood;
  suggestedTitle: string;
  accentColor: string;
  palette: string[];
  source: 'gemini' | 'mock';
  notice?: string;
}

export function getSavedGeminiKey(): string {
  const envKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  const localKey = localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  return localKey.trim() || (envKey ? envKey.trim() : '');
}

export function hasEnvGeminiKey(): boolean {
  const envKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  return Boolean(envKey && envKey.trim().length > 0);
}

export function saveGeminiKey(key: string): void {
  if (!key.trim()) {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
    return;
  }
  localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
}

/**
 * Rasterizes any image URL (including local SVG or Data URL) into a compact JPEG base64
 * payload suitable for Google AI Studio Gemini Vision API.
 */
async function imageSrcToJpegBase64(imageSrc: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 1024;
      const scale = Math.min(1, maxDim / Math.max(img.width || 800, img.height || 800));
      const w = Math.max(1, Math.round((img.width || 800) * scale));
      const h = Math.max(1, Math.round((img.height || 800) * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.fillStyle = '#FAF9F6';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      resolve(dataUrl.split(',')[1] || '');
    };
    img.onerror = () => reject(new Error('Failed to load image for AI analysis'));
    img.src = imageSrc;
  });
}

function inferMockMoodFromHex(hex: string): ArtworkMood {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 180;
  const g = parseInt(clean.slice(2, 4), 16) || 90;
  const b = parseInt(clean.slice(4, 6), 16) || 60;

  if (r > 175 && g < 110 && b < 90) return 'festive';
  if (r > 170 && g >= 95 && b < 110) return 'warm';
  if (g >= r && b >= r * 0.7) return 'calm';
  return 'warm';
}

function buildMockAnalysis(
  accentColor: string,
  palette: string[],
  existingPhrase?: string,
  existingTitle?: string,
  notice?: string
): ArtworkAIAnalysisResult {
  const mood = inferMockMoodFromHex(accentColor);

  const presets: Record<
    ArtworkMood,
    { phrase: string; title: string; oneLiner: string; journal: string }
  > = {
    warm: {
      phrase: existingPhrase?.trim() || '짧지만 다채로운 계절의 빛을\n한 획에 담아내다',
      title: existingTitle?.trim() || '노을빛 여운의 기록',
      oneLiner: '따뜻하게 번지는 수채 안료 위에 단단한 먹의 골격을 세운 온기 어린 작품.',
      journal:
        '오늘 작업실에서는 따뜻한 노을빛 수채 물감을 코튼지 위에 넉넉히 풀어내며 작업을 시작했습니다.\n\n물감이 종이 결을 따라 천천히 번져 나가는 시간을 기다린 뒤, 마침내 먹이 닿았을 때 색과 먹이 서로의 경계를 부드럽게 안아주는 순간이 찾아옵니다. 작품 속 붉은 낙관과 함께 이 온기가 바라보는 이의 공간에도 오래 머물기를 바랍니다.',
    },
    calm: {
      phrase: existingPhrase?.trim() || '마음이 잠시 멈춰 서는 자리,\n고요한 바람이 지나간다',
      title: existingTitle?.trim() || '새벽 안개의 문장',
      oneLiner: '담백한 수묵 담채와 정제된 필압이 빚어낸 고요한 미술관의 호흡.',
      journal:
        '복잡한 생각을 덜어내고 싶을수록 붓에 묻히는 물의 양은 맑아지고 획의 속도는 느려집니다.\n\n한 겹씩 얇게 씻어낸 담채 위에 정갈한 문장을 얹어, 눈이 아닌 호흡으로 읽히는 작품을 만들고자 했습니다. 여백이 넓은 만큼 관람자 각자의 사유가 들어설 자리가 넉넉히 열려 있습니다.',
    },
    festive: {
      phrase: existingPhrase?.trim() || '피어나는 계절의 축복처럼\n평온함이 함께하기를',
      title: existingTitle?.trim() || '계절의 화관과 안부',
      oneLiner: '생동감 있는 보태니컬 수채와 힘 있는 먹글씨가 어우러진 화사한 축복의 기록.',
      journal:
        '잎맥과 꽃잎 하나하나에 맑은 수채 물감을 겹쳐 올리며 누군가의 하루를 응원하는 마음을 그렸습니다.\n\n화려한 색감 속에서도 중심을 잡아주는 묵직한 먹글씨와 붉은 낙관 덕분에 공간에 걸었을 때 단정하면서도 화사한 존재감을 드러냅니다.',
    },
  };

  const p = presets[mood];
  return {
    calligraphyText: p.phrase,
    oneLiner: p.oneLiner,
    journalDraft: p.journal,
    recommendedMood: mood,
    suggestedTitle: p.title,
    accentColor,
    palette,
    source: 'mock',
    notice,
  };
}

export async function analyzeArtworkWithAI(
  imageSrc: string,
  options?: { apiKey?: string; existingTitle?: string; existingPhrase?: string }
): Promise<ArtworkAIAnalysisResult> {
  // 1. Always run zero-cost Canvas API dominant color extraction first
  const { accentColor, palette } = await extractAccentColorFromImage(imageSrc);

  const apiKey = (options?.apiKey ?? getSavedGeminiKey()).trim();
  if (!apiKey) {
    return buildMockAnalysis(
      accentColor,
      palette,
      options?.existingPhrase,
      options?.existingTitle,
      'Gemini API 키가 입력되지 않아 Canvas 컬러 추출 + 기본 Mock AI 분석 결과를 적용했습니다.'
    );
  }

  try {
    const base64Jpeg = await imageSrcToJpegBase64(imageSrc);
    const prompt = `당신은 수채화 캘리그래피 작가 신순애(브랜드: RAUM 라움)의 전속 미술관 큐레이터입니다.
첨부된 작품 이미지를 살펴보고 아래 JSON 형식으로만 응답하세요.
{
  "calligraphyText": "이미지 속 손글씨/캘리그래피 문구를 줄바꿈(\\n) 포함해 정확히 OCR 추출. 글씨가 흐리면 의미에 맞게 한국어로 복원",
  "suggestedTitle": "미술관 도록에 어울리는 시적인 한국어 작품 제목 (15자 내외)",
  "oneLiner": "전시 캡션용 한 줄 평 (한국어, 40~65자)",
  "journalDraft": "작가 노트에 실을 2문단(빈 줄 \\n\\n 구분)의 우아한 에세이 초안 (한국어)",
  "recommendedMood": "warm | calm | festive 중 가장 어울리는 1개 (노을·오렌지·골드 계열이면 warm, 안개·수묵·차분한 계열이면 calm, 리스·꽃·축복 계열이면 festive)"
}`;

    const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    let parsedJson: Record<string, string> | null = null;
    let lastError = '';

    for (const model of models) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      mimeType: 'image/jpeg',
                      data: base64Jpeg,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.5,
            },
          }),
        }
      );

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        lastError = `Gemini API (${model}) HTTP ${res.status}: ${errBody.slice(0, 120)}`;
        continue;
      }

      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (rawText) {
        const cleanJson = rawText
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```$/i, '')
          .trim();
        parsedJson = JSON.parse(cleanJson) as Record<string, string>;
        break;
      }
    }

    if (!parsedJson) {
      return buildMockAnalysis(
        accentColor,
        palette,
        options?.existingPhrase,
        options?.existingTitle,
        `${lastError || 'Gemini 응답 파싱 실패'} — 기본 Mock 분석으로 대체되었습니다.`
      );
    }

    const rawMood = (parsedJson.recommendedMood || '').toLowerCase();
    const recommendedMood: ArtworkMood =
      rawMood === 'calm' || rawMood === 'festive' || rawMood === 'warm'
        ? rawMood
        : inferMockMoodFromHex(accentColor);

    return {
      calligraphyText: parsedJson.calligraphyText || options?.existingPhrase || '',
      suggestedTitle: parsedJson.suggestedTitle || options?.existingTitle || '무제',
      oneLiner: parsedJson.oneLiner || '',
      journalDraft: parsedJson.journalDraft || '',
      recommendedMood,
      accentColor,
      palette,
      source: 'gemini',
      notice: 'Google Gemini 무료 티어 비전 분석 + Canvas 컬러 추출이 완료되었습니다.',
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '네트워크 오류';
    return buildMockAnalysis(
      accentColor,
      palette,
      options?.existingPhrase,
      options?.existingTitle,
      `Gemini 호출 중 오류(${msg})가 발생해 Mock 분석 결과를 표시합니다.`
    );
  }
}
