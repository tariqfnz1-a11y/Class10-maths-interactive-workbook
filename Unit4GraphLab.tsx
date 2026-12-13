import React, {useMemo, useState} from 'react';
import {CheckCircle2, AlertTriangle, RotateCcw} from 'lucide-react';
import {MathTex} from '../MathTex';

type FunctionFamily = 'linear' | 'quadratic' | 'sqrt' | 'reciprocal' | 'abs';

const SVG_SIZE = 440;
const RANGE = 8; // -8 to 8

const toSvgX = (x: number) => ((x + RANGE) / (2 * RANGE)) * SVG_SIZE;
const toSvgY = (y: number) => ((RANGE - y) / (2 * RANGE)) * SVG_SIZE;

function fmtNum(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

export const Unit4GraphLab: React.FC = () => {
  const [family, setFamily] = useState<FunctionFamily>('linear');
  const [a, setA] = useState<number>(2);
  const [h, setH] = useState<number>(1);
  const [k, setK] = useState<number>(-1);
  const [testX, setTestX] = useState<number>(2);
  const [restrictQuad, setRestrictQuad] = useState<boolean>(true);
  const [showMirrorLine, setShowMirrorLine] = useState<boolean>(true);
  const [showInverse, setShowInverse] = useState<boolean>(true);

  const evalFn = useMemo(() => {
    return (x: number): number | null => {
      switch (family) {
        case 'linear':
          return a * (x - h) + k;
        case 'quadratic':
          if (restrictQuad && x < h) return null;
          return a * (x - h) * (x - h) + k;
        case 'sqrt':
          if (x < h) return null;
          return a * Math.sqrt(x - h) + k;
        case 'reciprocal':
          if (Math.abs(x - h) < 0.08) return null;
          return a / (x - h) + k;
        case 'abs':
          return a * Math.abs(x - h) + k;
      }
    };
  }, [family, a, h, k, restrictQuad]);

  const evalInv = useMemo(() => {
    return (x: number): number | null => {
      if (Math.abs(a) < 0.05) return null;
      switch (family) {
        case 'linear':
          return (x - k) / a + h;
        case 'quadratic': {
          if (!restrictQuad) return null;
          const inside = (x - k) / a;
          if (inside < 0) return null;
          return h + Math.sqrt(inside);
        }
        case 'sqrt': {
          const t = (x - k) / a;
          if (t < 0) return null;
          return h + t * t;
        }
        case 'reciprocal':
          if (Math.abs(x - k) < 0.08) return null;
          return a / (x - k) + h;
        case 'abs':
          return null;
      }
    };
  }, [family, a, h, k, restrictQuad]);

  const buildCurvePaths = (fn: (x: number) => number | null): string[] => {
    const paths: string[] = [];
    let current = '';
    let prevY: number | null = null;
    const step = 0.06;

    for (let x = -RANGE; x <= RANGE + 0.001; x += step) {
      const y = fn(x);
      if (y === null || !Number.isFinite(y) || Math.abs(y) > RANGE + 4) {
        if (current) {
          paths.push(current);
          current = '';
        }
        prevY = null;
        continue;
      }
      if (prevY !== null && Math.abs(y - prevY) > 6) {
        if (current) {
          paths.push(current);
          current = '';
        }
      }
      const sx = toSvgX(x).toFixed(1);
      const sy = toSvgY(y).toFixed(1);
      current += current ? ` L ${sx} ${sy}` : `M ${sx} ${sy}`;
      prevY = y;
    }
    if (current) paths.push(current);
    return paths;
  };

  const mainPaths = useMemo(() => buildCurvePaths(evalFn), [evalFn]);
  const invPaths = useMemo(
    () => (showInverse ? buildCurvePaths(evalInv) : []),
    [evalInv, showInverse],
  );

  const isInvertible = useMemo(() => {
    if (Math.abs(a) < 0.05) return false;
    if (family === 'abs') return false;
    if (family === 'quadratic' && !restrictQuad) return false;
    return true;
  }, [family, a, restrictQuad]);

  const testY = evalFn(testX);

  const metadata = useMemo(() => {
    const hTerm = h === 0 ? 'x' : h > 0 ? `(x - ${h})` : `(x + ${Math.abs(h)})`;
    const kTerm = k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
    const xMinusK = k === 0 ? 'x' : k > 0 ? `(x - ${k})` : `(x + ${Math.abs(k)})`;
    const hAdd = h === 0 ? '' : h > 0 ? ` + ${h}` : ` - ${Math.abs(h)}`;

    switch (family) {
      case 'linear':
        return {
          fx: `f(x) = ${a}${hTerm}${kTerm}`,
          inv: a !== 0 ? `f^{-1}(x) = \\frac{${xMinusK}}{${a}}${hAdd}` : '\\text{Undefined (constant)}',
          domain: '(-\\infty, \\infty)',
          range: a !== 0 ? '(-\\infty, \\infty)' : `\\{${k}\\}`,
        };
      case 'quadratic':
        return {
          fx: `f(x) = ${a}${hTerm}^2${kTerm}${restrictQuad ? `, \\; x \\ge ${h}` : ''}`,
          inv:
            restrictQuad && a !== 0
              ? `f^{-1}(x) = ${h} + \\sqrt{\\frac{${xMinusK}}{${a}}}`
              : '\\text{Not 1-to-1 on } \\mathbb{R}',
          domain: restrictQuad ? `[${h}, \\infty)` : '(-\\infty, \\infty)',
          range: a > 0 ? `[${k}, \\infty)` : a < 0 ? `(-\\infty, ${k}]` : `\\{${k}\\}`,
        };
      case 'sqrt':
        return {
          fx: `f(x) = ${a}\\sqrt{${h === 0 ? 'x' : h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`}}${kTerm}`,
          inv:
            a !== 0
              ? `f^{-1}(x) = \\left(\\frac{${xMinusK}}{${a}}\\right)^2${hAdd}, \\; ${a > 0 ? `x \\ge ${k}` : `x \\le ${k}`}`
              : '\\text{Undefined}',
          domain: `[${h}, \\infty)`,
          range: a > 0 ? `[${k}, \\infty)` : a < 0 ? `(-\\infty, ${k}]` : `\\{${k}\\}`,
        };
      case 'reciprocal':
        return {
          fx: `f(x) = \\frac{${a}}{${h === 0 ? 'x' : h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`}}${kTerm}`,
          inv:
            a !== 0
              ? `f^{-1}(x) = \\frac{${a}}{${k === 0 ? 'x' : k > 0 ? `x - ${k}` : `x + ${Math.abs(k)}`}}${hAdd}`
              : '\\text{Undefined}',
          domain: `\\mathbb{R} \\setminus \\{${h}\\}`,
          range: a !== 0 ? `\\mathbb{R} \\setminus \\{${k}\\}` : `\\{${k}\\}`,
        };
      case 'abs':
        return {
          fx: `f(x) = ${a}|${h === 0 ? 'x' : h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`}|${kTerm}`,
          inv: '\\text{Fails Horizontal Line Test on } \\mathbb{R}',
          domain: '(-\\infty, \\infty)',
          range: a > 0 ? `[${k}, \\infty)` : a < 0 ? `(-\\infty, ${k}]` : `\\{${k}\\}`,
        };
    }
  }, [family, a, h, k, restrictQuad]);

  const handleReset = () => {
    setFamily('linear');
    setA(2);
    setH(1);
    setK(-1);
    setTestX(2);
    setRestrictQuad(true);
    setShowMirrorLine(true);
    setShowInverse(true);
  };

  const gridTicks = [-6, -4, -2, 0, 2, 4, 6];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
      {/* Left Interactive Graph Canvas */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs text-slate-500">Sections 4.1–4.4 · Standard Graphs &amp; Inverse Reflection</div>
            <h2 className="text-lg font-bold text-slate-900">Coordinate Graph &amp; Reflection Lab</h2>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-sky-700 font-semibold">
              <span className="inline-block h-0.5 w-4 bg-sky-600" />
              <span>f(x)</span>
            </span>
            {showMirrorLine && (
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-slate-400" />
                <span>y = x</span>
              </span>
            )}
            {showInverse && isInvertible && (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <span className="inline-block h-0.5 w-4 bg-emerald-600" />
                <span>f⁻¹(x)</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex justify-center">
          <svg
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            className="w-full max-w-[440px] rounded-lg border border-slate-200 bg-[#F8FAFC]"
            role="img"
            aria-label="Interactive coordinate plane plotting f(x) and f inverse(x)"
          >
            {/* Minor Gridlines */}
            {Array.from({length: 17}, (_, i) => i - RANGE).map((t) => (
              <g key={t}>
                <line
                  x1={toSvgX(t)}
                  y1={0}
                  x2={toSvgX(t)}
                  y2={SVG_SIZE}
                  stroke={t === 0 ? '#64748B' : '#E2E8F0'}
                  strokeWidth={t === 0 ? 1.5 : 0.75}
                />
                <line
                  x1={0}
                  y1={toSvgY(t)}
                  x2={SVG_SIZE}
                  y2={toSvgY(t)}
                  stroke={t === 0 ? '#64748B' : '#E2E8F0'}
                  strokeWidth={t === 0 ? 1.5 : 0.75}
                />
              </g>
            ))}

            {/* Axis Tick Labels */}
            {gridTicks
              .filter((t) => t !== 0)
              .map((t) => (
                <g key={`lbl-${t}`}>
                  <text
                    x={toSvgX(t)}
                    y={toSvgY(0) + 13}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {t}
                  </text>
                  <text
                    x={toSvgX(0) - 8}
                    y={toSvgY(t) + 3}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {t}
                  </text>
                </g>
              ))}

            {/* Reflection Diagonal y = x */}
            {showMirrorLine && (
              <line
                x1={toSvgX(-RANGE)}
                y1={toSvgY(-RANGE)}
                x2={toSvgX(RANGE)}
                y2={toSvgY(RANGE)}
                stroke="#94A3B8"
                strokeWidth={1.5}
                strokeDasharray="6 5"
              />
            )}

            {/* Inverse Curve */}
            {invPaths.map((d, idx) => (
              <path
                key={`inv-${idx}`}
                d={d}
                fill="none"
                stroke="#059669"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            ))}

            {/* Primary Function Curve */}
            {mainPaths.map((d, idx) => (
              <path
                key={`fn-${idx}`}
                d={d}
                fill="none"
                stroke="#0284C7"
                strokeWidth={2.75}
                strokeLinecap="round"
              />
            ))}

            {/* Test Input Point (x0, f(x0)) and Reflected Point (f(x0), x0) */}
            {testY !== null && Math.abs(testY) <= RANGE && (
              <g>
                {showInverse && isInvertible && (
                  <>
                    <line
                      x1={toSvgX(testX)}
                      y1={toSvgY(testY)}
                      x2={toSvgX(testY)}
                      y2={toSvgY(testX)}
                      stroke="#CBD5E1"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={toSvgX(testY)}
                      cy={toSvgY(testX)}
                      r={5}
                      fill="#059669"
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                  </>
                )}
                <circle
                  cx={toSvgX(testX)}
                  cy={toSvgY(testY)}
                  r={5.5}
                  fill="#0284C7"
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
              </g>
            )}
          </svg>
        </div>

        {/* Live Point Readout */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-lg bg-slate-50 p-4 text-xs">
          <div>
            <span className="text-slate-500">Evaluated Point on f(x): </span>
            <span className="font-mono font-semibold text-sky-800 tabular-nums">
              {testY !== null ? `(${fmtNum(testX)}, ${fmtNum(testY)})` : `x = ${fmtNum(testX)} outside domain`}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Reflected Point on f⁻¹(x): </span>
            <span className="font-mono font-semibold text-emerald-800 tabular-nums">
              {isInvertible && testY !== null
                ? `(${fmtNum(testY)}, ${fmtNum(testX)})`
                : 'Not applicable'}
            </span>
          </div>
        </div>
      </div>

      {/* Right Control & Formula Deck */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h3 className="text-base font-bold text-slate-900">Function Parameters</h3>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Function Family Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Standard Graph Family</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(
              [
                ['linear', 'Linear'],
                ['quadratic', 'Quadratic'],
                ['sqrt', 'Square Root'],
                ['reciprocal', 'Reciprocal'],
                ['abs', 'Absolute Value'],
              ] as [FunctionFamily, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFamily(key)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  family === key
                    ? 'border-sky-600 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Parameter Sliders */}
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="u4-a" className="font-medium text-slate-700">
                Scale / Slope (a)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{a}</span>
            </div>
            <input
              id="u4-a"
              type="range"
              min={-3}
              max={3}
              step={0.5}
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="u4-h" className="font-medium text-slate-700">
                Horizontal Shift (h)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{h}</span>
            </div>
            <input
              id="u4-h"
              type="range"
              min={-4}
              max={4}
              step={1}
              value={h}
              onChange={(e) => setH(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="u4-k" className="font-medium text-slate-700">
                Vertical Shift (k)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{k}</span>
            </div>
            <input
              id="u4-k"
              type="range"
              min={-4}
              max={4}
              step={1}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="u4-x0" className="font-medium text-slate-700">
                Test Evaluation Input (x₀)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{testX}</span>
            </div>
            <input
              id="u4-x0"
              type="range"
              min={-6}
              max={6}
              step={0.5}
              value={testX}
              onChange={(e) => setTestX(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-2.5 border-t border-slate-100 pt-4 text-xs">
          {family === 'quadratic' && (
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="font-medium text-slate-700">Restrict domain x ≥ h for invertibility</span>
              <input
                type="checkbox"
                checked={restrictQuad}
                onChange={(e) => setRestrictQuad(e.target.checked)}
                className="h-4 w-4 accent-sky-600 rounded"
              />
            </label>
          )}
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="font-medium text-slate-700">Show reflection line y = x</span>
            <input
              type="checkbox"
              checked={showMirrorLine}
              onChange={(e) => setShowMirrorLine(e.target.checked)}
              className="h-4 w-4 accent-sky-600 rounded"
            />
          </label>
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="font-medium text-slate-700">Plot inverse graph f⁻¹(x)</span>
            <input
              type="checkbox"
              checked={showInverse}
              onChange={(e) => setShowInverse(e.target.checked)}
              className="h-4 w-4 accent-emerald-600 rounded"
            />
          </label>
        </div>

        {/* Live Mathematical Analysis */}
        <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Horizontal Line Test</span>
            {isInvertible ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>One-to-One (Invertible)</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <AlertTriangle className="h-4 w-4" />
                <span>Not One-to-One</span>
              </span>
            )}
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="text-slate-500">Function Rule</div>
            <MathTex latex={metadata.fx} block />
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="text-slate-500">Inverse Function Rule</div>
            <MathTex latex={metadata.inv} block />
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-3 text-xs">
            <div>
              <div className="text-slate-500 mb-1">Domain</div>
              <MathTex latex={metadata.domain} />
            </div>
            <div>
              <div className="text-slate-500 mb-1">Range</div>
              <MathTex latex={metadata.range} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
