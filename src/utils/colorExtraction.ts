type RGB = {
  r: number;
  g: number;
  b: number;
};

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

function getColorDistance(color1: RGB, color2: RGB): number {
  return Math.sqrt(
    Math.pow(color1.r - color2.r, 2) +
    Math.pow(color1.g - color2.g, 2) +
    Math.pow(color1.b - color2.b, 2)
  );
}

function isColorSimilar(color1: RGB, color2: RGB, threshold: number = 30): boolean {
  return getColorDistance(color1, color2) < threshold;
}

function isNearWhite(color: RGB, threshold: number = 240): boolean {
  return color.r > threshold && color.g > threshold && color.b > threshold;
}

function isNearBlack(color: RGB, threshold: number = 20): boolean {
  return color.r < threshold && color.g < threshold && color.b < threshold;
}

export async function extractDominantColors(
  imageFile: File,
  maxColors: number = 8
): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }

    img.onload = () => {
      const maxDimension = 200;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxDimension) {
          height = (height * maxDimension) / width;
          width = maxDimension;
        }
      } else {
        if (height > maxDimension) {
          width = (width * maxDimension) / height;
          height = maxDimension;
        }
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      const imageData = ctx.getImageData(0, 0, width, height);
      const pixels = imageData.data;
      const colorCounts: Map<string, { color: RGB; count: number }> = new Map();

      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        const a = pixels[i + 3];

        if (a < 128) continue;

        const color: RGB = { r, g, b };

        if (isNearWhite(color) || isNearBlack(color)) continue;

        const key = `${Math.floor(r / 10)}_${Math.floor(g / 10)}_${Math.floor(b / 10)}`;

        if (colorCounts.has(key)) {
          const existing = colorCounts.get(key)!;
          existing.count++;
          existing.color.r = (existing.color.r * (existing.count - 1) + r) / existing.count;
          existing.color.g = (existing.color.g * (existing.count - 1) + g) / existing.count;
          existing.color.b = (existing.color.b * (existing.count - 1) + b) / existing.count;
        } else {
          colorCounts.set(key, { color, count: 1 });
        }
      }

      const sortedColors = Array.from(colorCounts.values())
        .sort((a, b) => b.count - a.count);

      const dominantColors: RGB[] = [];

      for (const { color } of sortedColors) {
        if (dominantColors.length >= maxColors) break;

        const isSimilar = dominantColors.some(existingColor =>
          isColorSimilar(color, existingColor, 50)
        );

        if (!isSimilar) {
          dominantColors.push(color);
        }
      }

      const hexColors = dominantColors.map(color =>
        rgbToHex(color.r, color.g, color.b)
      );

      resolve(hexColors);
    };

    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };

    img.src = URL.createObjectURL(imageFile);
  });
}

function hexToRGB(hex: string): RGB {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

export function getColorName(hex: string): string {
  const rgb = hexToRGB(hex);
  const { r, g, b } = rgb;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  const saturation = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255));

  if (saturation < 0.1) {
    if (lightness > 230) return 'White';
    if (lightness > 180) return 'Light Gray';
    if (lightness > 100) return 'Gray';
    if (lightness > 50) return 'Dark Gray';
    return 'Black';
  }

  let hue = 0;
  if (max !== min) {
    const delta = max - min;
    if (max === r) {
      hue = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
    } else if (max === g) {
      hue = ((b - r) / delta + 2) / 6;
    } else {
      hue = ((r - g) / delta + 4) / 6;
    }
  }

  const hueDegrees = hue * 360;

  const isLight = lightness > 180;
  const isDark = lightness < 80;
  const prefix = isLight ? 'Light ' : isDark ? 'Dark ' : '';

  if (hueDegrees < 15 || hueDegrees >= 345) return prefix + 'Red';
  if (hueDegrees < 45) return prefix + 'Orange';
  if (hueDegrees < 70) return prefix + 'Yellow';
  if (hueDegrees < 150) return prefix + 'Green';
  if (hueDegrees < 200) return prefix + 'Cyan';
  if (hueDegrees < 250) {
    if (isDark) return 'Navy';
    if (isLight) return 'Light Blue';
    return 'Blue';
  }
  if (hueDegrees < 290) return prefix + 'Purple';
  if (hueDegrees < 330) return prefix + 'Magenta';
  return prefix + 'Pink';
}
