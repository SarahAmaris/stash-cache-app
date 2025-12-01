export function decimalToFraction(decimal: number): string {
  if (decimal === 0) return '0';

  const whole = Math.floor(decimal);
  const fractionalPart = decimal - whole;

  if (fractionalPart === 0) {
    return whole.toString();
  }

  const commonFractions: { [key: number]: string } = {
    0.125: '⅛',
    0.25: '¼',
    0.333: '⅓',
    0.375: '⅜',
    0.5: '½',
    0.625: '⅝',
    0.666: '⅔',
    0.75: '¾',
    0.875: '⅞',
  };

  const tolerance = 0.02;
  for (const [dec, frac] of Object.entries(commonFractions)) {
    if (Math.abs(fractionalPart - parseFloat(dec)) < tolerance) {
      return whole > 0 ? `${whole} ${frac}` : frac;
    }
  }

  return decimal.toFixed(2);
}

export function fractionToDecimal(input: string): number {
  input = input.trim();

  const fractionMap: { [key: string]: number } = {
    '⅛': 0.125,
    '¼': 0.25,
    '⅓': 0.333,
    '⅜': 0.375,
    '½': 0.5,
    '⅝': 0.625,
    '⅔': 0.666,
    '¾': 0.75,
    '⅞': 0.875,
  };

  for (const [symbol, value] of Object.entries(fractionMap)) {
    if (input.includes(symbol)) {
      const parts = input.split(symbol);
      const whole = parts[0].trim() ? parseFloat(parts[0]) : 0;
      return whole + value;
    }
  }

  const mixedMatch = input.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedMatch) {
    const whole = parseInt(mixedMatch[1]);
    const numerator = parseInt(mixedMatch[2]);
    const denominator = parseInt(mixedMatch[3]);
    return whole + numerator / denominator;
  }

  const fractionMatch = input.match(/^(\d+)\/(\d+)$/);
  if (fractionMatch) {
    const numerator = parseInt(fractionMatch[1]);
    const denominator = parseInt(fractionMatch[2]);
    return numerator / denominator;
  }

  return parseFloat(input) || 0;
}

export function formatYardage(quantity: number, unit: string): string {
  if (unit === 'yards') {
    const fraction = decimalToFraction(quantity);
    if (quantity === 1) return `${fraction} yard`;
    return `${fraction} yards`;
  }

  if (unit === 'meters') {
    const fraction = decimalToFraction(quantity);
    if (quantity === 1) return `${fraction} meter`;
    return `${fraction} meters`;
  }

  if (quantity === 0) return unit;

  return `${quantity} ${unit}`;
}
