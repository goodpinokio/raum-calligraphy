/**
 * 100% Client-Side Accent Color Extractor (Zero External API Cost)
 * Uses HTML5 Canvas API to sample an uploaded calligraphy artwork,
 * filtering out hanji paper whites and pure charcoal blacks to surface
 * seal stamps (낙관), mineral pigments, or warm ink-wash tones.
 */

export interface ExtractedColorResult {
  accentColor: string;
  palette: string[];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
}

export async function extractAccentColorFromImage(
  imageSrc: string
): Promise<ExtractedColorResult> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ accentColor: '#9E2A2B', palette: ['#9E2A2B', '#1A1A1A', '#6E6A65'] });
          return;
        }

        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        interface Bucket {
          rSum: number;
          gSum: number;
          bSum: number;
          weight: number;
          count: number;
        }

        const accentBuckets = new Map<string, Bucket>();
        const toneBuckets = new Map<string, Bucket>();

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 180) continue;

          const [, s, l] = rgbToHsl(r, g, b);

          // Skip bright hanji background and very deep pure black
          if (l > 0.88 && s < 0.2) continue;

          const qr = Math.floor(r / 24);
          const qg = Math.floor(g / 24);
          const qb = Math.floor(b / 24);
          const key = `${qr}-${qg}-${qb}`;

          // Accent candidate: has noticeable chromaticity and balanced lightness
          if (s >= 0.18 && l >= 0.14 && l <= 0.78) {
            const weight = s * 3.5 + (1 - Math.abs(l - 0.44)) * 1.2;
            const prev = accentBuckets.get(key) || {
              rSum: 0,
              gSum: 0,
              bSum: 0,
              weight: 0,
              count: 0,
            };
            prev.rSum += r;
            prev.gSum += g;
            prev.bSum += b;
            prev.weight += weight;
            prev.count += 1;
            accentBuckets.set(key, prev);
          } else if (l >= 0.12 && l <= 0.75) {
            // Fallback mid-tone sumi/paper tones for strictly monochrome works
            const prev = toneBuckets.get(key) || {
              rSum: 0,
              gSum: 0,
              bSum: 0,
              weight: 0,
              count: 0,
            };
            prev.rSum += r;
            prev.gSum += g;
            prev.bSum += b;
            prev.weight += 1;
            prev.count += 1;
            toneBuckets.set(key, prev);
          }
        }

        const sortedAccents = [...accentBuckets.values()].sort(
          (a, b) => b.weight - a.weight
        );
        const sortedTones = [...toneBuckets.values()].sort(
          (a, b) => b.count - a.count
        );

        const toHex = (b: Bucket) =>
          rgbToHex(b.rSum / b.count, b.gSum / b.count, b.bSum / b.count);

        const paletteSet = new Set<string>();
        sortedAccents.slice(0, 4).forEach((b) => paletteSet.add(toHex(b)));
        sortedTones.slice(0, 3).forEach((b) => {
          if (paletteSet.size < 4) paletteSet.add(toHex(b));
        });

        const palette = [...paletteSet];
        const accentColor =
          sortedAccents.length > 0
            ? toHex(sortedAccents[0])
            : sortedTones.length > 0
            ? toHex(sortedTones[0])
            : '#9E2A2B';

        resolve({
          accentColor,
          palette: palette.length > 0 ? palette : [accentColor, '#1A1A1A', '#6E6A65'],
        });
      } catch {
        resolve({ accentColor: '#9E2A2B', palette: ['#9E2A2B', '#1A1A1A', '#6E6A65'] });
      }
    };

    img.onerror = () => {
      resolve({ accentColor: '#9E2A2B', palette: ['#9E2A2B', '#1A1A1A', '#6E6A65'] });
    };

    img.src = imageSrc;
  });
}

/**
 * Compresses an uploaded image file to fit cleanly in localStorage while
 * preserving crisp detail for 2D zoom & 3D texture mapping.
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxDimension = 1400,
  quality = 0.86
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('이미지 파일을 읽을 수 없습니다.'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      // Preserve crisp SVG uploads directly if small
      if (file.type === 'image/svg+xml' && dataUrl.length < 250_000) {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = '#F9F8F4';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
