import React, {useMemo, useState} from 'react';
import {RotateCcw} from 'lucide-react';
import {MathTex} from '../MathTex';

type VectorOp = 'add' | 'sub' | 'scalar' | 'unit';

const SVG_SIZE = 440;
const RANGE = 10;

const toSvgX = (x: number) => ((x + RANGE) / (2 * RANGE)) * SVG_SIZE;
const toSvgY = (y: number) => ((RANGE - y) / (2 * RANGE)) * SVG_SIZE;

function fmtComp(x: number, y: number): string {
  const rx = Math.round(x * 100) / 100 || 0;
  const ry = Math.round(y * 100) / 100 || 0;
  const xPart = `${rx}\\mathbf{i}`;
  const yPart = ry >= 0 ? `+ ${ry}\\mathbf{j}` : `- ${Math.abs(ry)}\\mathbf{j}`;
  return `${xPart} ${yPart}`;
}

export const Unit6VectorLab: React.FC = () => {
  const [op, setOp] = useState<VectorOp>('add');
  const [ux, setUx] = useState<number>(3);
  const [uy, setUy] = useState<number>(4);
  const [vx, setVx] = useState<number>(4);
  const [vy, setVy] = useState<number>(-2);
  const [scalarK, setScalarK] = useState<number>(2);

  const metrics = useMemo(() => {
    const magU = Math.hypot(ux, uy);
    const magV = Math.hypot(vx, vy);

    let rx = ux;
    let ry = uy;
    let resLabel = 'r';
    if (op === 'add') {
      rx = ux + vx;
      ry = uy + vy;
      resLabel = 'u + v';
    } else if (op === 'sub') {
      rx = ux - vx;
      ry = uy - vy;
      resLabel = 'u - v';
    } else if (op === 'scalar') {
      rx = scalarK * ux;
      ry = scalarK * uy;
      resLabel = `${scalarK}u`;
    } else {
      rx = magU > 0 ? ux / magU : 0;
      ry = magU > 0 ? uy / magU : 0;
      resLabel = 'û';
    }

    const magR = Math.hypot(rx, ry);
    const angleDeg = magR > 0 ? (Math.atan2(ry, rx) * 180) / Math.PI : 0;

    return {magU, magV, rx, ry, magR, angleDeg, resLabel};
  }, [op, ux, uy, vx, vy, scalarK]);

  const originX = toSvgX(0);
  const originY = toSvgY(0);

  const handleReset = () => {
    setOp('add');
    setUx(3);
    setUy(4);
    setVx(4);
    setVy(-2);
    setScalarK(2);
  };

  const gridTicks = [-8, -6, -4, -2, 0, 2, 4, 6, 8];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
      {/* Left: SVG Vector Coordinate Canvas */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs text-slate-500">Sections 6.1–6.5 · Component Form &amp; Unit Vectors</div>
            <h2 className="text-lg font-bold text-slate-900">2D Plane Vector Canvas</h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-sky-700 font-semibold">
              <span className="inline-block h-0.5 w-4 bg-sky-600" />
              <span>u</span>
            </span>
            {(op === 'add' || op === 'sub') && (
              <span className="inline-flex items-center gap-1.5 text-amber-700 font-semibold">
                <span className="inline-block h-0.5 w-4 bg-amber-600" />
                <span>v</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
              <span className="inline-block h-0.5 w-4 bg-emerald-600" />
              <span>{metrics.resLabel}</span>
            </span>
          </div>
        </div>

        <div className="flex justify-center">
          <svg
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            className="w-full max-w-[440px] rounded-lg border border-slate-200 bg-[#F8FAFC]"
            role="img"
            aria-label="Interactive 2D plane vector diagram"
          >
            <defs>
              <marker id="arrow-u" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M 0 1 L 8 4 L 0 7 z" fill="#0284C7" />
              </marker>
              <marker id="arrow-v" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M 0 1 L 8 4 L 0 7 z" fill="#D97706" />
              </marker>
              <marker id="arrow-r" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M 0 1 L 8 4 L 0 7 z" fill="#059669" />
              </marker>
            </defs>

            {/* Gridlines */}
            {Array.from({length: 21}, (_, i) => i - RANGE).map((t) => (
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

            {/* Axis Labels */}
            {gridTicks
              .filter((t) => t !== 0)
              .map((t) => (
                <g key={`vt-${t}`}>
                  <text
                    x={toSvgX(t)}
                    y={originY + 13}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {t}
                  </text>
                  <text
                    x={originX - 8}
                    y={toSvgY(t) + 3}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {t}
                  </text>
                </g>
              ))}

            {/* Unit Circle Overlay for Unit Vector Mode */}
            {op === 'unit' && (
              <circle
                cx={originX}
                cy={originY}
                r={SVG_SIZE / (2 * RANGE)}
                fill="none"
                stroke="#10B981"
                strokeWidth={1.25}
                strokeDasharray="4 3"
              />
            )}

            {/* Head-to-Tail Parallelogram Guide for Addition / Subtraction */}
            {op === 'add' && (
              <line
                x1={toSvgX(ux)}
                y1={toSvgY(uy)}
                x2={toSvgX(metrics.rx)}
                y2={toSvgY(metrics.ry)}
                stroke="#D97706"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
            )}
            {op === 'sub' && (
              <line
                x1={toSvgX(vx)}
                y1={toSvgY(vy)}
                x2={toSvgX(ux)}
                y2={toSvgY(uy)}
                stroke="#059669"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
            )}

            {/* Vector u */}
            {(ux !== 0 || uy !== 0) && (
              <line
                x1={originX}
                y1={originY}
                x2={toSvgX(ux)}
                y2={toSvgY(uy)}
                stroke="#0284C7"
                strokeWidth={2.75}
                markerEnd="url(#arrow-u)"
              />
            )}

            {/* Vector v */}
            {(op === 'add' || op === 'sub') && (vx !== 0 || vy !== 0) && (
              <line
                x1={originX}
                y1={originY}
                x2={toSvgX(vx)}
                y2={toSvgY(vy)}
                stroke="#D97706"
                strokeWidth={2.5}
                markerEnd="url(#arrow-v)"
              />
            )}

            {/* Resultant Vector */}
            {(metrics.rx !== 0 || metrics.ry !== 0) && (
              <line
                x1={originX}
                y1={originY}
                x2={toSvgX(metrics.rx)}
                y2={toSvgY(metrics.ry)}
                stroke="#059669"
                strokeWidth={3}
                markerEnd="url(#arrow-r)"
              />
            )}
          </svg>
        </div>

        {/* Live Component Readout */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-lg bg-slate-50 p-4 text-xs tabular-nums">
          <div>
            <div className="text-slate-500">|u| Magnitude</div>
            <div className="font-mono font-semibold text-sky-800">{metrics.magU.toFixed(2)}</div>
          </div>
          <div>
            <div className="text-slate-500">Resultant Magnitude</div>
            <div className="font-mono font-semibold text-emerald-800">{metrics.magR.toFixed(2)}</div>
          </div>
          <div>
            <div className="text-slate-500">Resultant Direction θ</div>
            <div className="font-mono font-semibold text-slate-900">
              {metrics.angleDeg.toFixed(1)}°
            </div>
          </div>
        </div>
      </div>

      {/* Right: Vector Controls */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h3 className="text-base font-bold text-slate-900">Vector Operation &amp; Components</h3>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Operation Selector */}
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ['add', 'Addition (u + v)'],
              ['sub', 'Subtraction (u - v)'],
              ['scalar', 'Scalar (k·u)'],
              ['unit', 'Unit Vector (û)'],
            ] as [VectorOp, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setOp(key)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                op === key
                  ? 'border-sky-600 bg-sky-50 text-sky-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Sliders for u */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="text-xs font-semibold text-sky-800">Vector u Components</div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="u6-ux" className="font-medium text-slate-700">
                Horizontal Component (uₓ)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{ux}</span>
            </div>
            <input
              id="u6-ux"
              type="range"
              min={-6}
              max={6}
              step={1}
              value={ux}
              onChange={(e) => setUx(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="u6-uy" className="font-medium text-slate-700">
                Vertical Component (uᵧ)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{uy}</span>
            </div>
            <input
              id="u6-uy"
              type="range"
              min={-6}
              max={6}
              step={1}
              value={uy}
              onChange={(e) => setUy(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>
        </div>

        {/* Sliders for v or k */}
        {(op === 'add' || op === 'sub') && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="text-xs font-semibold text-amber-800">Vector v Components</div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="u6-vx" className="font-medium text-slate-700">
                  Horizontal Component (vₓ)
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{vx}</span>
              </div>
              <input
                id="u6-vx"
                type="range"
                min={-6}
                max={6}
                step={1}
                value={vx}
                onChange={(e) => setVx(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="u6-vy" className="font-medium text-slate-700">
                  Vertical Component (vᵧ)
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{vy}</span>
              </div>
              <input
                id="u6-vy"
                type="range"
                min={-6}
                max={6}
                step={1}
                value={vy}
                onChange={(e) => setVy(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>
          </div>
        )}

        {op === 'scalar' && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="u6-k" className="font-medium text-slate-700">
                Scalar Multiplier (k)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{scalarK}</span>
            </div>
            <input
              id="u6-k"
              type="range"
              min={-2.5}
              max={2.5}
              step={0.5}
              value={scalarK}
              onChange={(e) => setScalarK(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>
        )}

        {/* Algebraic KaTeX Summary */}
        <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-4 space-y-2.5 text-xs">
          <div>
            <span className="text-slate-500">Vector u: </span>
            <MathTex latex={`\\mathbf{u} = ${fmtComp(ux, uy)}`} />
          </div>
          {(op === 'add' || op === 'sub') && (
            <div>
              <span className="text-slate-500">Vector v: </span>
              <MathTex latex={`\\mathbf{v} = ${fmtComp(vx, vy)}`} />
            </div>
          )}
          <div className="pt-2 border-t border-slate-200">
            <div className="text-emerald-800 font-semibold mb-1">
              {op === 'unit' ? 'Unit Vector û = u / |u|' : `Resultant (${metrics.resLabel})`}
            </div>
            {op === 'unit' && metrics.magU === 0 ? (
              <span className="text-amber-800 font-medium">
                Zero vector has no defined unit vector (|0| = 0).
              </span>
            ) : (
              <MathTex latex={fmtComp(metrics.rx, metrics.ry)} block />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
