import React from 'react';
import {ChapterTopic} from '../../types/mathApp';

interface TopicDiagramsProps {
  type: NonNullable<ChapterTopic['diagramType']>;
}

export const TopicDiagrams: React.FC<TopicDiagramsProps> = ({type}) => {
  if (type === 'mapping_vlt') {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-emerald-800">
            Valid Function Mapping (Each input → 1 output)
          </div>
          <svg viewBox="0 0 240 120" className="w-full max-w-[240px]" role="img" aria-label="Valid function mapping diagram">
            <ellipse cx="52" cy="60" rx="34" ry="48" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <ellipse cx="188" cy="60" rx="34" ry="48" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <text x="52" y="25" textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">Domain A</text>
            <text x="188" y="25" textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">Codomain B</text>
            <circle cx="52" cy="45" r="3.5" fill="#0284C7" />
            <circle cx="52" cy="68" r="3.5" fill="#0284C7" />
            <circle cx="52" cy="90" r="3.5" fill="#0284C7" />
            <circle cx="188" cy="48" r="3.5" fill="#059669" />
            <circle cx="188" cy="82" r="3.5" fill="#059669" />
            <text x="38" y="48" className="fill-slate-700 text-[10px] font-mono">-2</text>
            <text x="38" y="71" className="fill-slate-700 text-[10px] font-mono">2</text>
            <text x="38" y="93" className="fill-slate-700 text-[10px] font-mono">3</text>
            <text x="198" y="51" className="fill-slate-700 text-[10px] font-mono">4</text>
            <text x="198" y="85" className="fill-slate-700 text-[10px] font-mono">9</text>
            <line x1="56" y1="45" x2="183" y2="48" stroke="#0284C7" strokeWidth="1.5" />
            <line x1="56" y1="68" x2="183" y2="48" stroke="#0284C7" strokeWidth="1.5" />
            <line x1="56" y1="90" x2="183" y2="82" stroke="#0284C7" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-red-700">
            Not a Function (Vertical line hits twice)
          </div>
          <svg viewBox="0 0 240 120" className="w-full max-w-[240px]" role="img" aria-label="Vertical line test failure diagram">
            <line x1="20" y1="60" x2="220" y2="60" stroke="#94A3B8" strokeWidth="1" />
            <line x1="60" y1="12" x2="60" y2="108" stroke="#94A3B8" strokeWidth="1" />
            <path d="M 60 60 Q 110 15 190 15" fill="none" stroke="#64748B" strokeWidth="2" />
            <path d="M 60 60 Q 110 105 190 105" fill="none" stroke="#64748B" strokeWidth="2" />
            <line x1="130" y1="10" x2="130" y2="110" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="130" cy="23" r="4" fill="#DC2626" />
            <circle cx="130" cy="97" r="4" fill="#DC2626" />
            <text x="137" y="25" className="fill-red-700 text-[9px] font-mono">(x, y₁)</text>
            <text x="137" y="100" className="fill-red-700 text-[9px] font-mono">(x, y₂)</text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'inverse_reflection') {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 max-w-sm">
          <div className="text-xs font-semibold text-slate-900">
            Mirror Reflection Across y = x
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every point (a, b) on y = f(x) reflects across the diagonal y = x to (b, a) on y = f⁻¹(x).
          </p>
        </div>
        <svg viewBox="0 0 180 140" className="w-full max-w-[180px] shrink-0" role="img" aria-label="Inverse reflection across y equals x">
          <line x1="20" y1="120" x2="165" y2="120" stroke="#94A3B8" strokeWidth="1" />
          <line x1="30" y1="10" x2="30" y2="130" stroke="#94A3B8" strokeWidth="1" />
          <line x1="20" y1="130" x2="155" y2="10" stroke="#64748B" strokeWidth="1.25" strokeDasharray="4 3" />
          <line x1="25" y1="95" x2="135" y2="15" stroke="#0284C7" strokeWidth="2" />
          <line x1="45" y1="125" x2="155" y2="35" stroke="#059669" strokeWidth="2" />
          <circle cx="58" cy="71" r="3.5" fill="#0284C7" />
          <circle cx="84" cy="93" r="3.5" fill="#059669" />
          <line x1="58" y1="71" x2="84" y2="93" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 2" />
          <text x="142" y="20" className="fill-slate-500 text-[9px] font-mono">y=x</text>
          <text x="42" y="64" className="fill-sky-700 text-[9px] font-mono">f</text>
          <text x="142" y="58" className="fill-emerald-700 text-[9px] font-mono">f⁻¹</text>
        </svg>
      </div>
    );
  }

  if (type === 'fraction_lcd') {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2">
        <div className="text-xs font-semibold text-slate-900">
          Why Factoring Before Building LCD Works
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
          <div className="rounded-md bg-white border border-slate-200 p-2.5">
            <div className="font-semibold text-slate-800">1. Factor Denominators</div>
            <div className="font-mono text-slate-600 mt-1">x² - 16 = (x - 4)(x + 4)</div>
          </div>
          <div className="rounded-md bg-white border border-slate-200 p-2.5">
            <div className="font-semibold text-slate-800">2. Take Shared &amp; Extra Factors</div>
            <div className="font-mono text-sky-700 mt-1">LCD = (x - 4)(x + 4)</div>
          </div>
          <div className="rounded-md bg-white border border-slate-200 p-2.5">
            <div className="font-semibold text-slate-800">3. Scale &amp; Combine Tops</div>
            <div className="font-mono text-emerald-700 mt-1">5(x + 4) - 3x over LCD</div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'biquadratic_flow') {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2">
        <div className="text-xs font-semibold text-slate-900">
          Section 5.3 Type (i) Three-Stage Reduction Pipeline
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
          <div className="rounded-md bg-white border border-slate-200 p-2.5">
            <div className="font-semibold text-slate-800">Stage 1 · Substitute y = x²</div>
            <div className="font-mono text-slate-600 mt-1">ax⁴ + bx² + c → ay² + by + c = 0</div>
          </div>
          <div className="rounded-md bg-white border border-slate-200 p-2.5">
            <div className="font-semibold text-slate-800">Stage 2 · Solve Quadratic</div>
            <div className="font-mono text-sky-700 mt-1">y = y₁ or y = y₂</div>
          </div>
          <div className="rounded-md bg-white border border-slate-200 p-2.5">
            <div className="font-semibold text-slate-800">Stage 3 · Back-Substitute</div>
            <div className="font-mono text-emerald-700 mt-1">x = ±√y₁, ±√y₂ (for y ≥ 0)</div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'position_displacement') {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 max-w-sm">
          <div className="text-xs font-semibold text-slate-900">
            Displacement Vector AB = OB - OA
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Walking from O to A and then from A to B reaches the same point as walking directly from
            O to B: OA + AB = OB, so AB = OB - OA.
          </p>
        </div>
        <svg viewBox="0 0 180 130" className="w-full max-w-[180px] shrink-0" role="img" aria-label="Triangle law showing AB equals OB minus OA">
          <defs>
            <marker id="diag-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M 0 0.5 L 6 3 L 0 5.5 z" fill="#0284C7" />
            </marker>
            <marker id="diag-arrow-green" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M 0 0.5 L 6 3 L 0 5.5 z" fill="#059669" />
            </marker>
          </defs>
          <circle cx="24" cy="108" r="3" fill="#0F172A" />
          <text x="12" y="118" className="fill-slate-700 text-[9px] font-mono">O</text>
          <line x1="24" y1="108" x2="72" y2="35" stroke="#0284C7" strokeWidth="2" markerEnd="url(#diag-arrow)" />
          <line x1="24" y1="108" x2="152" y2="68" stroke="#0284C7" strokeWidth="2" markerEnd="url(#diag-arrow)" />
          <line x1="74" y1="33" x2="150" y2="66" stroke="#059669" strokeWidth="2.2" markerEnd="url(#diag-arrow-green)" />
          <text x="72" y="24" className="fill-slate-800 text-[9px] font-mono">A</text>
          <text x="156" y="72" className="fill-slate-800 text-[9px] font-mono">B</text>
          <text x="114" y="42" className="fill-emerald-700 text-[9px] font-semibold">AB</text>
        </svg>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1 max-w-sm">
        <div className="text-xs font-semibold text-slate-900">
          Head-to-Tail Vector Addition (u + v)
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Placing v at the tip of u produces the resultant diagonal u + v directly from the origin.
        </p>
      </div>
      <svg viewBox="0 0 180 130" className="w-full max-w-[180px] shrink-0" role="img" aria-label="Head to tail vector addition diagram">
        <defs>
          <marker id="add-u" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M 0 0.5 L 6 3 L 0 5.5 z" fill="#0284C7" />
          </marker>
          <marker id="add-v" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M 0 0.5 L 6 3 L 0 5.5 z" fill="#D97706" />
          </marker>
          <marker id="add-r" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M 0 0.5 L 6 3 L 0 5.5 z" fill="#059669" />
          </marker>
        </defs>
        <line x1="22" y1="108" x2="105" y2="85" stroke="#0284C7" strokeWidth="2" markerEnd="url(#add-u)" />
        <line x1="108" y1="84" x2="152" y2="28" stroke="#D97706" strokeWidth="2" markerEnd="url(#add-v)" />
        <line x1="22" y1="108" x2="150" y2="28" stroke="#059669" strokeWidth="2.2" markerEnd="url(#add-r)" />
        <text x="58" y="108" className="fill-sky-700 text-[9px] font-semibold">u</text>
        <text x="136" y="64" className="fill-amber-700 text-[9px] font-semibold">v</text>
        <text x="74" y="62" className="fill-emerald-700 text-[9px] font-semibold">u + v</text>
      </svg>
    </div>
  );
};
