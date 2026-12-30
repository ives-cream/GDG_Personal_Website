import { type MouseEvent, useMemo, useState } from 'react';
import type { LabFocus, Locale } from '../data/masterProfile';

interface BiomedicalTelemetryPanelProps {
  locale: Locale;
  onFocusLab: (focus: LabFocus) => void;
}

interface RadarAxis {
  id: string;
  zhLabel: string;
  enLabel: string;
  value: number;
  focus: LabFocus;
}

const RADAR_AXES: RadarAxis[] = [
  { id: 'cardio', zhLabel: '心血管工程', enLabel: 'Cardio Twin', value: 0.94, focus: 'cardiac' },
  { id: 'spatial', zhLabel: '混合實境醫療', enLabel: 'MR Medical', value: 0.92, focus: 'spatial' },
  { id: 'edge-ai', zhLabel: '邊緣 AI / LLM', enLabel: 'Edge AI / LLM', value: 0.88, focus: 'console' },
  { id: 'neuro', zhLabel: '計算神經科學', enLabel: 'Comp. Neuro', value: 0.78, focus: 'console' },
  { id: 'systems', zhLabel: '系統與資安', enLabel: 'Systems & Sec', value: 0.82, focus: 'overview' },
];

function computeEcgMv(tSec: number, bpm: number, hrvMod: number, showRawNoise: boolean): number {
  const basePeriod = 60 / bpm;
  const modulatedPhase =
    (tSec / basePeriod + hrvMod * 0.055 * Math.sin(tSec * 1.45)) % 1;
  const u = modulatedPhase < 0 ? modulatedPhase + 1 : modulatedPhase;

  let mv = 0;
  mv += 0.14 * Math.exp(-Math.pow((u - 0.16) / 0.032, 2));
  mv -= 0.16 * Math.exp(-Math.pow((u - 0.27) / 0.012, 2));
  mv += 1.18 * Math.exp(-Math.pow((u - 0.30) / 0.013, 2));
  mv -= 0.28 * Math.exp(-Math.pow((u - 0.335) / 0.015, 2));
  mv += 0.32 * Math.exp(-Math.pow((u - 0.56) / 0.055, 2));

  if (showRawNoise) {
    mv += 0.055 * Math.sin(tSec * 2.1) + 0.045 * Math.sin(tSec * 58.0) * Math.cos(tSec * 19.0);
  }
  return mv;
}

export function BiomedicalTelemetryPanel({
  locale,
  onFocusLab,
}: BiomedicalTelemetryPanelProps) {
  const [bpm, setBpm] = useState(72);
  const [hrvMod, setHrvMod] = useState(0.45);
  const [signalMode, setSignalMode] = useState<'filtered' | 'raw'>('filtered');
  const [probeIndex, setProbeIndex] = useState<number | null>(null);
  const [activeAxisId, setActiveAxisId] = useState<string>('cardio');

  const ecgSamples = useMemo(() => {
    const count = 220;
    const durationSec = 2.6;
    const pts: { t: number; mv: number; x: number; y: number }[] = [];
    for (let i = 0; i < count; i++) {
      const t = (i / (count - 1)) * durationSec;
      const mv = computeEcgMv(t, bpm, hrvMod, signalMode === 'raw');
      const x = (i / (count - 1)) * 520;
      const y = 132 - mv * 78;
      pts.push({ t, mv, x, y });
    }
    return pts;
  }, [bpm, hrvMod, signalMode]);

  const ecgPath = useMemo(() => {
    return ecgSamples
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
  }, [ecgSamples]);

  const rrIntervalMs = Math.round(60000 / bpm);
  const rmssdMs = (18 + hrvMod * 54 * (72 / bpm)).toFixed(1);

  const handleSvgMouseMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const idx = Math.round(relX * (ecgSamples.length - 1));
    setProbeIndex(idx);
  };

  const probeSample = probeIndex !== null ? ecgSamples[probeIndex] : null;

  const radarCenter = 128;
  const radarMaxR = 84;
  const radarVertices = useMemo(() => {
    return RADAR_AXES.map((axis, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / RADAR_AXES.length;
      return {
        ...axis,
        angle,
        outerX: radarCenter + Math.cos(angle) * radarMaxR,
        outerY: radarCenter + Math.sin(angle) * radarMaxR,
        dataX: radarCenter + Math.cos(angle) * radarMaxR * axis.value,
        dataY: radarCenter + Math.sin(angle) * radarMaxR * axis.value,
        labelX: radarCenter + Math.cos(angle) * (radarMaxR + 24),
        labelY: radarCenter + Math.sin(angle) * (radarMaxR + 20),
      };
    });
  }, []);

  const radarDataPolygon = radarVertices
    .map((v) => `${v.dataX.toFixed(1)},${v.dataY.toFixed(1)}`)
    .join(' ');

  return (
    <div className="rounded-[22px] bg-[#FCF8F0] border border-[#3F5E4D]/25 shadow-[0_20px_50px_-28px_rgba(31,46,39,0.28)] p-6 sm:p-9 space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-[#3F5E4D]/20">
        <div className="space-y-1">
          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1F2E27]">
            {locale === 'zh'
              ? '研究領域羅盤 × 生理訊號手繪紀錄儀'
              : 'Research Compass × Interactive ECG & HRV Chart Recorder'}
          </h3>
          <p className="text-xs text-[#54675D]">
            {locale === 'zh'
              ? '調整心率與自律神經變異參數即時觀察 ECG 紙帶波形，或點擊左側五維羅盤頂點聚焦 3D 研究工坊。'
              : 'Tune heart rate and HRV parameters to inspect synthesized Lead-II ECG paper traces, or click any compass vertex to focus the 3D atelier.'}
          </p>
        </div>
        <span className="text-xs font-mono text-[#A65B32] whitespace-nowrap shrink-0">
          {locale === 'zh' ? '計算建模示範 · 非臨床診斷' : 'Modeling Demo · Educational'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Chart 1: 5-Axis Research Footprint Botanical Compass */}
        <div className="lg:col-span-5 flex flex-col items-center space-y-3">
          <svg
            viewBox="0 0 256 256"
            className="w-full max-w-[280px] h-auto select-none"
            role="img"
            aria-label={locale === 'zh' ? '五維研究領域分布羅盤圖' : 'Five-axis research domain compass'}
          >
            {[0.33, 0.66, 1.0].map((ring) => {
              const pts = radarVertices
                .map(
                  (v) =>
                    `${(radarCenter + Math.cos(v.angle) * radarMaxR * ring).toFixed(1)},${(
                      radarCenter +
                      Math.sin(v.angle) * radarMaxR * ring
                    ).toFixed(1)}`
                )
                .join(' ');
              return (
                <polygon
                  key={ring}
                  points={pts}
                  fill="none"
                  stroke="rgba(63, 94, 77, 0.24)"
                  strokeWidth="1"
                />
              );
            })}

            {radarVertices.map((v) => (
              <line
                key={v.id}
                x1={radarCenter}
                y1={radarCenter}
                x2={v.outerX}
                y2={v.outerY}
                stroke="rgba(63, 94, 77, 0.24)"
                strokeWidth="1"
              />
            ))}

            <polygon
              points={radarDataPolygon}
              fill="rgba(52, 92, 75, 0.14)"
              stroke="#345C4B"
              strokeWidth="2"
            />

            {radarVertices.map((v) => {
              const isSelected = activeAxisId === v.id;
              return (
                <g
                  key={v.id}
                  onClick={() => {
                    setActiveAxisId(v.id);
                    onFocusLab(v.focus);
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    cx={v.dataX}
                    cy={v.dataY}
                    r={isSelected ? 5.5 : 4}
                    fill={isSelected ? '#B8462B' : '#345C4B'}
                  />
                  <text
                    x={v.labelX}
                    y={v.labelY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-[9.5px] font-mono"
                    fill={isSelected ? '#B8462B' : '#45584E'}
                    fontWeight={isSelected ? 600 : 400}
                  >
                    {locale === 'zh' ? v.zhLabel : v.enLabel}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="text-[11px] font-mono text-[#62736A] text-center">
            {locale === 'zh'
              ? '點擊任一羅盤頂點，立即聚焦至 3D 工坊對應工位'
              : 'Click any compass vertex to focus the matching 3D atelier station'}
          </p>
        </div>

        {/* Chart 2: Archival ECG Paper-Strip Recorder */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-3 gap-4 pb-3 border-b border-[#3F5E4D]/18">
            <div>
              <div className="text-[11px] font-mono text-[#62736A]">
                {locale === 'zh' ? '模擬心率' : 'Heart Rate'}
              </div>
              <div className="mt-0.5 flex items-baseline">
                <span className="text-2xl font-serif font-bold tabular-nums text-[#1F2E27]">
                  {bpm}
                </span>
                <span className="ml-1.5 text-xs font-mono text-[#6E6557]">BPM</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#62736A]">
                {locale === 'zh' ? 'R-R 間期' : 'R-R Interval'}
              </div>
              <div className="mt-0.5 flex items-baseline">
                <span className="text-2xl font-serif font-bold tabular-nums text-[#1F2E27]">
                  {rrIntervalMs}
                </span>
                <span className="ml-1.5 text-xs font-mono text-[#6E6557]">ms</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#62736A]">HRV RMSSD</div>
              <div className="mt-0.5 flex items-baseline">
                <span className="text-2xl font-serif font-bold tabular-nums text-[#2B6D63]">
                  {rmssdMs}
                </span>
                <span className="ml-1.5 text-xs font-mono text-[#6E6557]">ms</span>
              </div>
            </div>
          </div>

          {/* Warm Vintage Clinical Paper Strip Oscilloscope */}
          <div className="relative rounded-xl bg-[#F4ECE0] border border-[#B36B2C]/30 overflow-hidden p-3.5 shadow-[inset_0_2px_10px_rgba(31,46,39,0.06)]">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#5B5449] mb-1.5">
              <span>
                {signalMode === 'filtered'
                  ? 'Lead II · Bandpass Filtered (0.5–40 Hz)'
                  : 'Lead II · Raw Wearable Acquisition'}
              </span>
              <span className="tabular-nums text-[#B8462B] font-medium">
                {probeSample
                  ? `t = ${probeSample.t.toFixed(2)} s · ${probeSample.mv.toFixed(2)} mV`
                  : locale === 'zh'
                    ? '移動滑鼠量測波形座標'
                    : 'Hover trace to probe (t, mV)'}
              </span>
            </div>

            <svg
              viewBox="0 0 520 180"
              onMouseMove={handleSvgMouseMove}
              onMouseLeave={() => setProbeIndex(null)}
              className="w-full h-36 sm:h-40 cursor-crosshair block"
              role="img"
              aria-label="Interactive synthesized Lead-II ECG waveform"
            >
              {/* Classic coral-sepia ECG graph paper grid */}
              {Array.from({ length: 14 }).map((_, i) => (
                <line
                  key={`v-${i}`}
                  x1={i * 40}
                  y1={0}
                  x2={i * 40}
                  y2={180}
                  stroke="rgba(184, 70, 43, 0.14)"
                  strokeWidth="1"
                />
              ))}
              {Array.from({ length: 6 }).map((_, i) => (
                <line
                  key={`h-${i}`}
                  x1={0}
                  y1={i * 36}
                  x2={520}
                  y2={i * 36}
                  stroke="rgba(184, 70, 43, 0.14)"
                  strokeWidth="1"
                />
              ))}

              {/* Isoelectric 0 mV baseline */}
              <line
                x1={0}
                y1={132}
                x2={520}
                y2={132}
                stroke="rgba(52, 92, 75, 0.35)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />

              {/* Ink ECG trace */}
              <path
                d={ecgPath}
                fill="none"
                stroke={signalMode === 'filtered' ? '#24584C' : '#B8462B'}
                strokeWidth="2.1"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {probeSample && (
                <g>
                  <line
                    x1={probeSample.x}
                    y1={0}
                    x2={probeSample.x}
                    y2={180}
                    stroke="rgba(184, 70, 43, 0.65)"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={probeSample.x}
                    cy={probeSample.y}
                    r="4.2"
                    fill="#B8462B"
                    stroke="#FCF8F0"
                    strokeWidth="1.5"
                  />
                </g>
              )}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-5">
              <label className="flex items-center gap-2.5 text-xs font-mono text-[#45584E]">
                <span>BPM</span>
                <input
                  type="range"
                  min={55}
                  max={120}
                  step={1}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  className="w-24 accent-[#345C4B] cursor-pointer"
                />
              </label>
              <label className="flex items-center gap-2.5 text-xs font-mono text-[#45584E]">
                <span>HRV</span>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={hrvMod}
                  onChange={(e) => setHrvMod(Number(e.target.value))}
                  className="w-24 accent-[#B36B2C] cursor-pointer"
                />
              </label>
            </div>

            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-[#EDE4D2] border border-[#3F5E4D]/20"
              role="group"
              aria-label="Signal filter mode"
            >
              <button
                type="button"
                onClick={() => setSignalMode('filtered')}
                aria-pressed={signalMode === 'filtered'}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  signalMode === 'filtered'
                    ? 'bg-[#345C4B] text-[#FAF6EE] shadow-xs'
                    : 'text-[#4F6358] hover:text-[#1F2E27]'
                }`}
              >
                {locale === 'zh' ? '濾波後訊號' : 'Filtered'}
              </button>
              <button
                type="button"
                onClick={() => setSignalMode('raw')}
                aria-pressed={signalMode === 'raw'}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  signalMode === 'raw'
                    ? 'bg-[#B8462B] text-[#FAF6EE] shadow-xs'
                    : 'text-[#4F6358] hover:text-[#1F2E27]'
                }`}
              >
                {locale === 'zh' ? '原始穿戴訊號' : 'Raw Sensor'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
