export const colorMap = new Map<string, string>(); // Map to store staffId -> color

const randomColors = ['#F2F3FF', '#F2FFF8', '#FFC0C0']; // Predefined colors with additional colors added

export const generateColor = (() => {
  const usedColors = new Set<string>(); // Track used colors

  // Load color map from localStorage if available
  const savedColorMap = localStorage.getItem('colorMap');
  if (savedColorMap) {
    const parsedColorMap = JSON.parse(savedColorMap);
    Object.keys(parsedColorMap).forEach((staffId) => {
      colorMap.set(staffId, parsedColorMap[staffId]);
      usedColors.add(parsedColorMap[staffId]);
    });
  }

  return (staffId: string) => {
    if (colorMap.has(staffId)) return colorMap.get(staffId)!; // Return existing color

    // Generate a new color that is not already used
    let newColor = null;

    for (const color of randomColors) {
      if (!usedColors.has(color)) {
        newColor = color;
        break;
      }
    }

    // If all colors are used, loop back to the beginning of the list
    if (!newColor) {
      newColor = randomColors[usedColors.size % randomColors.length];
    }

    usedColors.add(newColor);
    colorMap.set(staffId, newColor);

    // Save updated colorMap to localStorage
    localStorage.setItem(
      'colorMap',
      JSON.stringify(Object.fromEntries(colorMap)),
    );

    return newColor;
  };
})();

const baseColors = [
  { color: '#FFF2F2', borderColor: '#FFC0C0' },
  { color: '#F2FFF8', borderColor: '#79C887' },
  { color: '#F2F3FF', borderColor: '#C0CFFF' },
  { color: '#FFF2FC', borderColor: '#FFA0FC' },
  { color: '#FFF7EB', borderColor: '#CD7F03' },
  { color: '#FFE9EC', borderColor: '#FF4C6A' },
  { color: '#FFC5D9', borderColor: '#D5006A' },
  { color: '#9AFFF5', borderColor: '#00796B' },
  { color: '#B2F7FF', borderColor: '#00B8D4' },
  { color: '#FFD4C6', borderColor: '#F4511E' },
  { color: '#A2FFC8', borderColor: '#1B5E20' },
  { color: '#C7B8EC', borderColor: '#311B92' },
  { color: '#FFA5A5', borderColor: '#B71C1C' },
  { color: '#E1E1E1', borderColor: '#616161' },
  { color: '#E2B3EF', borderColor: '#6A1B9A' },
  { color: '#C8E7CA', borderColor: '#388E3C' },
  { color: '#B1E6FE', borderColor: '#0288D1' },
  { color: '#FFECB4', borderColor: '#FF8F00' },
  { color: '#FFF9C4', borderColor: '#FF5E00' },
  { color: '#FFE0B2', borderColor: '#FF5722' },
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

function hexToHSL(hex: string): { h: number; s: number; l: number } {
  const r = parseInt(hex.substring(1, 3), 16) / 255;
  const g = parseInt(hex.substring(3, 5), 16) / 255;
  const b = parseInt(hex.substring(5, 7), 16) / 255;

  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0;
  const l: number = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h, s, l };
}

function hslToHex(h: number, s: number, l: number): string {
  s = s;
  l = l;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0,
    g = 0,
    b = 0;

  if (hp >= 0 && hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else if (hp <= 6) [r, g, b] = [c, 0, x];

  const m = l - c / 2;
  const toHex = (val: number): string =>
    Math.round((val + m) * 255)
      .toString(16)
      .padStart(2, '0');

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Map to ensure unique color assignment for each id
const idColorMap = new Map();
let nextColorIdx = 0;

export function getColorFromId(id: string): {
  background: string;
  border: string;
} {
  // If already assigned, return the same color
  if (idColorMap.has(id)) {
    return idColorMap.get(id);
  }

  // If we still have unused baseColors, assign next unique one
  if (nextColorIdx < baseColors.length) {
    const { color, borderColor } = baseColors[nextColorIdx];
    idColorMap.set(id, { background: color, border: borderColor });
    nextColorIdx++;
    return { background: color, border: borderColor };
  }

  // If all baseColors are used, fallback to HSL variation for uniqueness
  const hash = hashString(id);
  const baseIndex = hash % baseColors.length;
  const base = baseColors[baseIndex].color;
  const { h, s, l } = hexToHSL(base);

  // Stronger deterministic variation in hue and saturation
  const hueOffset = ((hash >> 3) % 60) - 30; // -30 to +30
  const satOffset = ((hash >> 5) % 20) - 10; // -10% to +10%
  const lightOffset = ((hash >> 7) % 12) - 6; // -6% to +6%

  const hVar = (h + hueOffset + 360) % 360;
  const sVar = Math.min(Math.max(s + satOffset / 100, 0.25), 0.7);
  const lVar = Math.min(Math.max(l + 0.05 + lightOffset / 100, 0.7), 0.87);

  // Lighter tone for background
  const bgL = Math.min(lVar + 0.04, 0.92);
  const background = hslToHex(hVar, sVar * 0.55, bgL);

  // Slightly less light for border
  const borderL = Math.max(lVar - 0.06, 0.6);
  const border = hslToHex(hVar, sVar * 0.7, borderL);

  idColorMap.set(id, { background, border });
  return { background, border };
}
