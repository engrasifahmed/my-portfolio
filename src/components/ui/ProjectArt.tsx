import type { ProjectVisual } from "@/data/portfolioData";

/**
 * Illustrative, animated diagrams for project cards that have no screenshot yet.
 * They depict how each system works (from its description) — never results or metrics.
 */
export function ProjectArt({ kind, className = "" }: { kind: ProjectVisual; className?: string }) {
  return (
    <div aria-hidden className={`relative h-full w-full ${className}`}>
      {kind === "portal" && <Portal />}
      {kind === "iot" && <IotEdge />}
      {kind === "pipeline" && <Pipeline />}
      {kind === "order" && <Order />}
      {kind === "geo" && <GeoXai />}
      {kind === "triage" && <Triage />}
      {kind === "sensor" && <Sensor />}
    </div>
  );
}

const box = "fill-[var(--bg-elevated)] stroke-[var(--line-strong)]";
const label = "fill-[var(--fg)] font-mono text-[11px]";
const sub = "fill-[var(--subtle)] font-mono text-[9px]";

/* Ilham Education: React 19 portal → 100+ Express REST APIs → MySQL + JWT/OTP */
function Portal() {
  const modules = [
    { x: 24, y: 42, t: "Student Portal", s: "applications · IELTS" },
    { x: 24, y: 108, t: "Admin Portal", s: "invoices · CMS · docs" },
    { x: 24, y: 174, t: "Auth & OTP", s: "JWT · bcrypt · mail" },
  ];
  return (
    <svg viewBox="0 0 360 250" className="h-full w-full">
      <path d="M164 59 H214 M164 125 H214 M164 191 H214 M214 59 V191 M214 125 H240" fill="none" stroke="var(--line-strong)" strokeWidth="1.5" />
      <path
        d="M164 59 H214 M164 125 H214 M164 191 H214 M214 125 H240"
        fill="none"
        stroke="var(--cyan)"
        strokeWidth="1.5"
        strokeDasharray="4 8"
        className="animate-dash"
      />
      {modules.map((m, i) => (
        <g key={m.t}>
          <rect x={m.x} y={m.y} width="140" height="34" rx="9" className={box} strokeWidth="1" />
          <circle cx={m.x + 14} cy={m.y + 17} r="3.5" fill={i === 0 ? "var(--cyan)" : "var(--emerald)"} />
          <text x={m.x + 26} y={m.y + 15} className={label}>{m.t}</text>
          <text x={m.x + 26} y={m.y + 27} className={sub}>{m.s}</text>
        </g>
      ))}
      <rect x="240" y="72" width="102" height="50" rx="10" className={box} strokeWidth="1.2" />
      <text x="291" y="94" textAnchor="middle" className={label}>Express API</text>
      <text x="291" y="109" textAnchor="middle" className={sub}>100+ endpoints</text>
      <path d="M291 122 V148" stroke="var(--emerald)" strokeWidth="1.5" strokeDasharray="3 5" className="animate-dash" />
      <rect x="240" y="148" width="102" height="44" rx="10" fill="none" stroke="var(--emerald)" strokeOpacity="0.7" strokeWidth="1" />
      <text x="291" y="168" textAnchor="middle" className={label}>MySQL</text>
      <text x="291" y="182" textAnchor="middle" className={sub}>triggers · migrations</text>
    </svg>
  );
}

/* LoRa Pilgrim Edge AI: wrist node (ESP32-S3, TinyML) → encrypted LoRa → Pi gateway → offline dashboard */
function IotEdge() {
  const nodes = [
    { x: 20, y: 28, t: "Wrist node", s: "ESP32-S3 + GNSS" },
    { x: 20, y: 108, t: "TinyML on wrist", s: "INT8 fall detection" },
    { x: 20, y: 188, t: "LoRa link", s: "AES-128-GCM, 2-way" },
    { x: 198, y: 148, t: "Pi gateway", s: "heat-strain risk" },
    { x: 198, y: 60, t: "Offline dashboard", s: "Supabase when online" },
  ];
  const path = "M92 62 V108 M92 142 V188 M164 205 H270 V182 M270 148 V94";
  return (
    <svg viewBox="0 0 360 250" className="h-full w-full">
      <path d={path} fill="none" stroke="var(--line-strong)" strokeWidth="1.5" />
      <path d={path} fill="none" stroke="var(--cyan)" strokeWidth="1.5" strokeDasharray="5 7" className="animate-dash" />
      {nodes.map((n, i) => (
        <g key={n.t}>
          <rect x={n.x} y={n.y} width="144" height="34" rx="9" className={box} strokeWidth="1" />
          <circle
            cx={n.x + 14}
            cy={n.y + 17}
            r="3.5"
            fill={i === 1 || i === 3 ? "#f59e0b" : "var(--cyan)"}
            className={i === 1 ? "animate-blink" : ""}
          />
          <text x={n.x + 26} y={n.y + 15} className={label}>{n.t}</text>
          <text x={n.x + 26} y={n.y + 27} className={sub}>{n.s}</text>
        </g>
      ))}
    </svg>
  );
}

/* Explainable AI for Oil Palm Yield: ERA5 + MODIS/Sentinel-2 → GroupKFold → SHAP/LIME */
function GeoXai() {
  const bars = [
    { y: 132, w: 96, t: "NDVI", c: "var(--emerald)" },
    { y: 158, w: 78, t: "Rainfall", c: "var(--cyan)" },
    { y: 184, w: 56, t: "Temp", c: "#f59e0b" },
  ];
  return (
    <svg viewBox="0 0 360 250" className="h-full w-full">
      <rect x="20" y="24" width="145" height="38" rx="9" className={box} strokeWidth="1" />
      <text x="34" y="41" className={label}>ERA5 Climate</text>
      <text x="34" y="54" className={sub}>reanalysis time-series</text>

      <rect x="195" y="24" width="145" height="38" rx="9" className={box} strokeWidth="1" />
      <text x="209" y="41" className={label}>MODIS / Sentinel-2</text>
      <text x="209" y="54" className={sub}>Google Earth Engine</text>

      <path d="M92 62 V84 H268 V62 M180 84 V104" fill="none" stroke="var(--line-strong)" strokeWidth="1.5" />
      <path d="M92 62 V84 H268 V62 M180 84 V104" fill="none" stroke="var(--cyan)" strokeWidth="1.5" strokeDasharray="4 6" className="animate-dash" />

      <rect x="20" y="104" width="320" height="118" rx="12" className={box} strokeWidth="1" />
      <text x="34" y="122" className={sub}>GROUPKFOLD · SHAP / LIME ATTRIBUTIONS</text>
      {bars.map((b) => (
        <g key={b.t}>
          <text x="34" y={b.y + 13} className={label}>{b.t}</text>
          <rect x="104" y={b.y + 2} width="216" height="14" rx="7" fill="var(--bg)" />
          <rect x="104" y={b.y + 2} width={b.w * 2} height="14" rx="7" fill={b.c} fillOpacity="0.8" />
        </g>
      ))}
    </svg>
  );
}

/* Internship agent: job API → filters → Claude scoring → CV → Telegram → approval → Gmail */
function Pipeline() {
  const nodes = [
    { x: 20, y: 30, t: "Job API", s: "weekday, via Worker" },
    { x: 20, y: 110, t: "Rule filters", s: "drop mismatches" },
    { x: 20, y: 190, t: "Claude checklist", s: "code adds points" },
    { x: 200, y: 190, t: "Tailored CV", s: "content by ID" },
    { x: 200, y: 110, t: "Telegram alert", s: "CV attached" },
    { x: 200, y: 30, t: "Gmail send", s: "after approval" },
  ];
  const path = "M90 64 V110 M90 144 V190 M160 207 H200 M270 190 V144 M270 110 V64";
  return (
    <svg viewBox="0 0 360 250" className="h-full w-full">
      <path d={path} fill="none" stroke="var(--line-strong)" strokeWidth="1.5" />
      <path d={path} fill="none" stroke="var(--cyan)" strokeWidth="1.5" strokeDasharray="4 8" className="animate-dash" />
      {nodes.map((n, i) => (
        <g key={n.t}>
          <rect x={n.x} y={n.y} width="140" height="34" rx="9" className={box} strokeWidth="1" />
          <circle cx={n.x + 14} cy={n.y + 17} r="3.5" fill={i === 2 ? "var(--cyan)" : "var(--emerald)"} className={i === 2 ? "animate-blink" : ""} />
          <text x={n.x + 26} y={n.y + 15} className={label}>{n.t}</text>
          <text x={n.x + 26} y={n.y + 27} className={sub}>{n.s}</text>
        </g>
      ))}
      {/* Human approval gate */}
      <g>
        <rect x="284" y="76" width="62" height="22" rx="11" fill="var(--bg-elevated)" stroke="var(--emerald)" strokeWidth="1" />
        <text x="315" y="91" textAnchor="middle" className="fill-[var(--emerald)] font-mono text-[9px]">1-tap ✓</text>
        <path d="M284 87 H271" stroke="var(--emerald)" strokeWidth="1" strokeDasharray="2 3" />
      </g>
    </svg>
  );
}

/* Clinical triage: patients stream in and are routed to low risk / uncertain / high risk. */
function Triage() {
  const lanes = [
    { y: 50, t: "Low risk", c: "var(--emerald)" },
    { y: 125, t: "Uncertain → clinician", c: "#f59e0b" },
    { y: 200, t: "High risk", c: "var(--cyan)" },
  ];
  return (
    <svg viewBox="0 0 360 250" className="h-full w-full">
      <rect x="20" y="95" width="92" height="60" rx="12" className={box} strokeWidth="1" />
      <text x="66" y="121" textAnchor="middle" className={label}>Ensemble</text>
      <text x="66" y="137" textAnchor="middle" className={sub}>+ uncertainty</text>
      {lanes.map((l, i) => (
        <g key={l.t}>
          <path d={`M112 125 C160 125 170 ${l.y} 214 ${l.y}`} fill="none" stroke="var(--line-strong)" strokeWidth="1.5" />
          <path
            d={`M112 125 C160 125 170 ${l.y} 214 ${l.y}`}
            fill="none"
            stroke={l.c}
            strokeWidth="1.5"
            strokeDasharray="3 9"
            className="animate-dash"
            style={{ animationDelay: `${i * 0.3}s` }}
          />
          <rect x="214" y={l.y - 16} width="128" height="32" rx="9" fill="none" stroke={l.c} strokeOpacity="0.6" strokeWidth="1" />
          <circle cx="230" cy={l.y} r="4" fill={l.c} />
          <text x="242" y={l.y + 4} className={label}>{l.t}</text>
        </g>
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx="10" cy={105 + i * 10} r="2.5" fill="var(--subtle)" className="animate-blink" style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
    </svg>
  );
}

/* Uni-Meals: a pre-order form — portion choice and payment method. */
function Order() {
  return (
    <svg viewBox="0 0 360 250" className="h-full w-full">
      <rect x="95" y="12" width="170" height="226" rx="22" className={box} strokeWidth="1.2" />
      <rect x="150" y="22" width="60" height="5" rx="2.5" fill="var(--line-strong)" />
      <text x="112" y="56" className="fill-[var(--fg)] text-[14px] font-semibold">Pre-order</text>
      <text x="112" y="72" className={sub}>home-style food, ahead of time</text>

      <text x="112" y="98" className={sub}>PORTION</text>
      <rect x="112" y="104" width="136" height="26" rx="8" fill="none" stroke="var(--cyan)" strokeWidth="1.2" />
      <circle cx="126" cy="117" r="5" fill="var(--cyan)" />
      <text x="138" y="121" className={label}>Normal rice</text>
      <rect x="112" y="136" width="136" height="26" rx="8" fill="none" stroke="var(--line-strong)" strokeWidth="1" />
      <circle cx="126" cy="149" r="5" fill="none" stroke="var(--subtle)" />
      <text x="138" y="153" className={label}>Extra rice</text>

      <text x="112" y="182" className={sub}>PAYMENT METHOD</text>
      <rect x="112" y="188" width="136" height="22" rx="7" fill="none" stroke="var(--line-strong)" strokeWidth="1" />
      <text x="122" y="203" className={sub}>choose…</text>
      <path d="M232 197 l4 4 l4 -4" fill="none" stroke="var(--subtle)" strokeWidth="1.2" />
      <rect x="112" y="216" width="136" height="14" rx="7" fill="var(--emerald)" className="animate-blink" />
    </svg>
  );
}

/* Sensor monitor: DHT temperature / humidity traces with an alert threshold. */
function Sensor() {
  const wave = (amp: number, phase: number, y: number) =>
    Array.from({ length: 61 }, (_, i) => {
      const x = 20 + i * 5.3;
      const v = Math.sin(i / 6 + phase) * amp + Math.sin(i / 2.3 + phase) * amp * 0.25;
      return `${i ? "L" : "M"}${x.toFixed(1)} ${(y + v).toFixed(1)}`;
    }).join(" ");
  return (
    <svg viewBox="0 0 360 250" className="h-full w-full">
      <rect x="20" y="20" width="320" height="170" rx="12" className={box} strokeWidth="1" />
      <path d="M28 72 H332" stroke="#f59e0b" strokeWidth="1" strokeDasharray="5 5" />
      <text x="330" y="66" textAnchor="end" className="fill-[#f59e0b] font-mono text-[9px]">alert threshold</text>
      <path d={wave(22, 0, 110)} fill="none" stroke="var(--cyan)" strokeWidth="1.6" strokeDasharray="6 4" className="animate-dash" />
      <path d={wave(14, 2, 150)} fill="none" stroke="var(--emerald)" strokeWidth="1.6" />
      <text x="32" y="40" className={label}>DHT · temperature</text>
      <text x="32" y="54" className={sub}>humidity</text>
      <g>
        <rect x="20" y="202" width="150" height="30" rx="8" className={box} strokeWidth="1" />
        <text x="32" y="221" className={label}>Serial ▸ alert</text>
        <circle cx="156" cy="217" r="4" fill="#f59e0b" className="animate-blink" />
        <rect x="190" y="202" width="150" height="30" rx="8" className={box} strokeWidth="1" />
        <text x="202" y="221" className={label}>Arduino · C++</text>
      </g>
    </svg>
  );
}
