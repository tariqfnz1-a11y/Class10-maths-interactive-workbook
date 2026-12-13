import React, {useMemo, useState} from 'react';
import {CheckCircle2, AlertTriangle} from 'lucide-react';
import {MathTex} from '../MathTex';

type LabMode = 'type1' | 'fractions';

interface BiquadraticPreset {
  label: string;
  a: number;
  b: number;
  c: number;
}

const PRESETS: BiquadraticPreset[] = [
  {label: 'x⁴ - 13x² + 36 = 0', a: 1, b: -13, c: 36},
  {label: '2x⁴ - 9x² + 4 = 0', a: 2, b: -9, c: 4},
  {label: '3x⁴ - 14x² + 8 = 0', a: 3, b: -14, c: 8},
  {label: 'x⁴ - 5x² - 36 = 0', a: 1, b: -5, c: -36},
];

function fmtRoot(val: number): string {
  const rounded = Math.round(val * 1000) / 1000;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

export const Unit5FractionLab: React.FC = () => {
  const [mode, setMode] = useState<LabMode>('type1');

  // Mode 1: Type (i) Quadratic-Reducible Explorer
  const [a, setA] = useState<number>(1);
  const [b, setB] = useState<number>(-13);
  const [c, setC] = useState<number>(36);

  // Mode 2: Rational Fraction Reduction & LCD Builder
  const [p, setP] = useState<number>(3);
  const [q, setQ] = useState<number>(2);
  const [kNum, setKNum] = useState<number>(4);

  const biquadraticAnalysis = useMemo(() => {
    const disc = b * b - 4 * a * c;
    const yRoots: number[] = [];
    if (disc > 0) {
      yRoots.push((-b - Math.sqrt(disc)) / (2 * a));
      yRoots.push((-b + Math.sqrt(disc)) / (2 * a));
    } else if (disc === 0) {
      yRoots.push(-b / (2 * a));
    }

    const xRoots: number[] = [];
    yRoots.forEach((y) => {
      if (y > 1e-7) {
        const r = Math.sqrt(y);
        xRoots.push(-r, r);
      } else if (Math.abs(y) <= 1e-7) {
        xRoots.push(0);
      }
    });
    xRoots.sort((m, n) => m - n);

    const bSign = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    const cSign = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
    const aStr = a === 1 ? '' : String(a);

    return {
      disc,
      yRoots,
      xRoots,
      originalLatex: `${aStr}x^4 ${bSign}x^2 ${cSign} = 0`,
      subLatex: `${aStr}y^2 ${bSign}y ${cSign} = 0`,
    };
  }, [a, b, c]);

  // SVG plot of P(x) = a x^4 + b x^2 + c scaled cleanly
  const svgWidth = 440;
  const svgHeight = 250;
  const xMin = -4.5;
  const xMax = 4.5;

  const curvePath = useMemo(() => {
    const evalP = (x: number) => a * x ** 4 + b * x ** 2 + c;
    // Find max amplitude in [-4, 4] for clean vertical scaling
    let maxAbs = 20;
    for (let x = -4; x <= 4; x += 0.2) {
      maxAbs = Math.max(maxAbs, Math.abs(evalP(x)));
    }
    const yScale = Math.min(maxAbs, 140);

    let d = '';
    for (let x = xMin; x <= xMax; x += 0.05) {
      const y = evalP(x);
      if (Math.abs(y) > yScale * 1.4) continue;
      const sx = ((x - xMin) / (xMax - xMin)) * svgWidth;
      const sy = svgHeight / 2 - (y / yScale) * (svgHeight * 0.42);
      d += d ? ` L ${sx.toFixed(1)} ${sy.toFixed(1)}` : `M ${sx.toFixed(1)} ${sy.toFixed(1)}`;
    }
    return {d, yScale};
  }, [a, b, c]);

  // Mode 2: Rational fraction expressions
  const rationalData = useMemo(() => {
    const sumPQ = p - q;
    const prodPQ = -p * q;
    const midTerm = sumPQ === 0 ? '' : sumPQ > 0 ? `+ ${sumPQ === 1 ? '' : sumPQ}x` : `- ${Math.abs(sumPQ) === 1 ? '' : Math.abs(sumPQ)}x`;
    const constTerm = prodPQ >= 0 ? `+ ${prodPQ}` : `- ${Math.abs(prodPQ)}`;

    // Example 2: kNum / (x - p) + 2 / (x + q)
    const constVal = kNum * q - 2 * p;
    const constStr =
      constVal === 0 ? '' : constVal > 0 ? ` + ${constVal}` : ` - ${Math.abs(constVal)}`;
    const numCombined = `${kNum + 2}x${constStr}`;

    return {
      reduceOriginal: `\\frac{x^2 - ${p * p}}{x^2 ${midTerm} ${constTerm}}`,
      reduceFactored: `\\frac{(x - ${p})(x + ${p})}{(x + ${p})(x - ${q})}`,
      reduceFinal:
        p === q
          ? `1, \\quad x \\neq \\pm ${p}`
          : `\\frac{x - ${p}}{x - ${q}}, \\quad x \\neq -${p}, ${q}`,
      addOriginal: `\\frac{${kNum}}{x - ${p}} + \\frac{2}{x + ${q}}`,
      addStep: `\\frac{${kNum}(x + ${q}) + 2(x - ${p})}{(x - ${p})(x + ${q})}`,
      addFinal: `\\frac{${numCombined}}{(x - ${p})(x + ${q})}, \\quad x \\neq ${p}, -${q}`,
    };
  }, [p, q, kNum]);

  return (
    <div className="space-y-6">
      {/* Mode Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
          <button
            onClick={() => setMode('type1')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'type1'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Section 5.3 Type (i) Equation Solver
          </button>
          <button
            onClick={() => setMode('fractions')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'fractions'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sections 5.1–5.2 Reduction &amp; LCD Builder
          </button>
        </div>

        <span className="text-xs text-slate-500">
          ALP Verified · Excludes Types (ii)–(iv) &amp; Real-World Word Problems
        </span>
      </div>

      {mode === 'type1' ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left: Step-by-Step Algebraic Solution + Real Roots Plot */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="text-xs text-slate-500">Section 5.3 · Exercise 5.4 Q1 (i–iii) Pattern</div>
              <h2 className="text-lg font-bold text-slate-900">
                Biquadratic Substitution: ax⁴ + bx² + c = 0
              </h2>
            </div>

            <div className="space-y-3">
              <div className="rounded-lg bg-slate-50 p-4 space-y-1">
                <div className="text-xs font-semibold text-slate-600">1. Target Type (i) Equation</div>
                <MathTex latex={biquadraticAnalysis.originalLatex} block />
              </div>

              <div className="rounded-lg bg-slate-50 p-4 space-y-1">
                <div className="text-xs font-semibold text-slate-600">
                  2. Substitute y = x² to Reduce to Quadratic
                </div>
                <MathTex latex={biquadraticAnalysis.subLatex} block />
                <div className="text-xs text-slate-600 tabular-nums">
                  Discriminant Δ = b² - 4ac ={' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {biquadraticAnalysis.disc}
                  </span>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 p-4 space-y-2">
                <div className="text-xs font-semibold text-slate-600">3. Roots for y = x²</div>
                {biquadraticAnalysis.yRoots.length > 0 ? (
                  <div className="flex flex-wrap gap-4 font-mono text-sm text-slate-900 tabular-nums">
                    {biquadraticAnalysis.yRoots.map((yr, idx) => (
                      <span key={idx}>
                        y{idx + 1} = {fmtRoot(yr)} {yr < 0 ? '(no real x)' : '(yields real x)'}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-amber-800 font-medium">
                    Discriminant Δ &lt; 0: No real roots for y, so no real roots for x.
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
                  {biquadraticAnalysis.xRoots.length > 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-700" />
                  )}
                  <span>Real Solution Set</span>
                </span>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {biquadraticAnalysis.xRoots.length > 0
                    ? `{ ${biquadraticAnalysis.xRoots.map(fmtRoot).join(', ')} }`
                    : '∅ (Empty over ℝ)'}
                </span>
              </div>
            </div>

            {/* Real Intercepts Plot */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                Real Intercepts of P(x) = ax⁴ + bx² + c
              </div>
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC]"
                role="img"
                aria-label="Graph of biquadratic polynomial and its real roots"
              >
                {/* x-axis & y-axis */}
                <line
                  x1={0}
                  y1={svgHeight / 2}
                  x2={svgWidth}
                  y2={svgHeight / 2}
                  stroke="#64748B"
                  strokeWidth={1.25}
                />
                <line
                  x1={svgWidth / 2}
                  y1={0}
                  x2={svgWidth / 2}
                  y2={svgHeight}
                  stroke="#94A3B8"
                  strokeWidth={1}
                />
                {[-4, -3, -2, -1, 1, 2, 3, 4].map((tick) => {
                  const sx = ((tick - xMin) / (xMax - xMin)) * svgWidth;
                  return (
                    <g key={tick}>
                      <line
                        x1={sx}
                        y1={svgHeight / 2 - 4}
                        x2={sx}
                        y2={svgHeight / 2 + 4}
                        stroke="#64748B"
                        strokeWidth={1}
                      />
                      <text
                        x={sx}
                        y={svgHeight / 2 + 16}
                        textAnchor="middle"
                        className="fill-slate-500 text-[10px] font-mono"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}
                {curvePath.d && (
                  <path
                    d={curvePath.d}
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                )}
                {biquadraticAnalysis.xRoots.map((xr, idx) => {
                  if (Math.abs(xr) > xMax) return null;
                  const sx = ((xr - xMin) / (xMax - xMin)) * svgWidth;
                  return (
                    <circle
                      key={idx}
                      cx={sx}
                      cy={svgHeight / 2}
                      r={5}
                      fill="#059669"
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right: Coefficient Sliders & Board Presets */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-4">
              Coefficients &amp; Board Presets
            </h3>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">Quick Factorable Presets</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PRESETS.map((pr) => (
                  <button
                    key={pr.label}
                    onClick={() => {
                      setA(pr.a);
                      setB(pr.b);
                      setC(pr.c);
                    }}
                    className={`rounded-lg border px-3 py-2 text-xs font-mono font-semibold text-left transition-colors cursor-pointer ${
                      a === pr.a && b === pr.b && c === pr.c
                        ? 'border-sky-600 bg-sky-50 text-sky-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {pr.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="u5-a" className="font-medium text-slate-700">
                    Leading Coefficient (a)
                  </label>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">{a}</span>
                </div>
                <input
                  id="u5-a"
                  type="range"
                  min={1}
                  max={4}
                  step={1}
                  value={a}
                  onChange={(e) => setA(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="u5-b" className="font-medium text-slate-700">
                    Middle Coefficient (b)
                  </label>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">{b}</span>
                </div>
                <input
                  id="u5-b"
                  type="range"
                  min={-20}
                  max={10}
                  step={1}
                  value={b}
                  onChange={(e) => setB(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="u5-c" className="font-medium text-slate-700">
                    Constant Term (c)
                  </label>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">{c}</span>
                </div>
                <input
                  id="u5-c"
                  type="range"
                  min={-40}
                  max={40}
                  step={1}
                  value={c}
                  onChange={(e) => setC(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left: Live Step-by-Step Simplification & Addition */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="text-xs text-slate-500">Sections 5.1–5.2 · Exercises 5.1–5.3 Pattern</div>
              <h2 className="text-lg font-bold text-slate-900">
                Interactive Factoring &amp; LCD Stepper
              </h2>
            </div>

            <div className="space-y-4">
              <div className="rounded-lg bg-slate-50 p-4 space-y-2">
                <div className="text-xs font-semibold text-slate-700">
                  Part A · Reducing a Rational Expression to Lowest Form
                </div>
                <MathTex latex={rationalData.reduceOriginal} block />
                <div className="text-xs text-slate-500">Factor numerator and denominator:</div>
                <MathTex latex={rationalData.reduceFactored} block />
                <div className="text-xs text-emerald-800 font-semibold">Reduced Form:</div>
                <MathTex latex={rationalData.reduceFinal} block />
              </div>

              <div className="rounded-lg bg-slate-50 p-4 space-y-2">
                <div className="text-xs font-semibold text-slate-700">
                  Part B · Adding Fractions via Least Common Denominator
                </div>
                <MathTex latex={rationalData.addOriginal} block />
                <div className="text-xs text-slate-500">Combine numerators over LCD (x - {p})(x + {q}):</div>
                <MathTex latex={rationalData.addStep} block />
                <div className="text-xs text-emerald-800 font-semibold">Combined Sum:</div>
                <MathTex latex={rationalData.addFinal} block />
              </div>
            </div>
          </div>

          {/* Right: Parameter Controls */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-4">
              Adjust Polynomial Roots &amp; Numerator
            </h3>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="u5-p" className="font-medium text-slate-700">
                  Root Parameter (p)
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{p}</span>
              </div>
              <input
                id="u5-p"
                type="range"
                min={1}
                max={6}
                step={1}
                value={p}
                onChange={(e) => setP(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="u5-q" className="font-medium text-slate-700">
                  Root Parameter (q)
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{q}</span>
              </div>
              <input
                id="u5-q"
                type="range"
                min={1}
                max={6}
                step={1}
                value={q}
                onChange={(e) => setQ(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="u5-knum" className="font-medium text-slate-700">
                  First Numerator Constant
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{kNum}</span>
              </div>
              <input
                id="u5-knum"
                type="range"
                min={1}
                max={8}
                step={1}
                value={kNum}
                onChange={(e) => setKNum(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>

            <div className="rounded-lg border border-slate-200 p-4 text-xs leading-relaxed text-slate-600">
              Notice how excluded values occur precisely where any original denominator factor
              vanishes—even after cancelling common factors like (x + {p}).
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
