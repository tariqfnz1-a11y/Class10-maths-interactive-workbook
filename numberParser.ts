/**
 * Safely parses student numerical responses supporting integers,
 * negative numbers, decimals, and simple fractions (e.g. "-3/4", "+2.5", "0.75").
 * Never uses eval().
 */
export function parseStudentNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/−/g, '-');
  if (!cleaned) return null;

  // Match simple fraction: optional sign + digits/decimal / optional sign + digits/decimal
  const fractionMatch = cleaned.match(/^([+-]?(?:\d+\.?\d*|\.\d+))\/([+-]?(?:\d+\.?\d*|\.\d+))$/);
  if (fractionMatch) {
    const num = Number(fractionMatch[1]);
    const den = Number(fractionMatch[2]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return num / den;
  }

  // Match decimal or integer
  const numberMatch = cleaned.match(/^[+-]?(?:\d+\.?\d*|\.\d+)$/);
  if (!numberMatch) return null;
  const val = Number(cleaned);
  return Number.isFinite(val) ? val : null;
}

export function isNumericalAnswerCorrect(
  rawInput: string,
  expectedValue: number,
  tolerance = 0.005,
): {validInput: boolean; parsedValue: number | null; isCorrect: boolean} {
  const parsedValue = parseStudentNumber(rawInput);
  if (parsedValue === null) {
    return {validInput: false, parsedValue: null, isCorrect: false};
  }
  const diff = Math.abs(parsedValue - expectedValue);
  return {
    validInput: true,
    parsedValue,
    isCorrect: diff <= tolerance,
  };
}
