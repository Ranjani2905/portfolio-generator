"use client";

import React, { useRef } from "react";
import { Check, Eye } from "lucide-react";
import styles from "./MagicPanel.module.css";

const STARS = [
  { left: "8%", top: "10%", size: 14, delay: 0 },
  { left: "88%", top: "8%", size: 20, delay: 1.2 },
  { left: "72%", top: "17%", size: 10, delay: 2.4 },
  { left: "94%", top: "38%", size: 12, delay: 0.6 },
  { left: "5%", top: "44%", size: 18, delay: 1.8 },
  { left: "12%", top: "90%", size: 12, delay: 3 },
  { left: "52%", top: "93%", size: 16, delay: 0.9 },
  { left: "90%", top: "88%", size: 14, delay: 2.1 },
  { left: "38%", top: "6%", size: 9, delay: 3.4 },
];

/** Routes from the resume to the avatar, the text and the project tiles. */
const SPARK_PATHS = [
  "M 0 0 C -50 -130, 0 -230, 40 -160",
  "M 0 0 C -20 -150, 90 -190, 170 -100",
  "M 0 0 C 20 -110, 170 -150, 300 -20",
];
const SPARKS = Array.from({ length: 12 }, (_, i) => ({
  path: SPARK_PATHS[i % SPARK_PATHS.length],
  delay: 1.7 + i * 0.16,
  size: 5 + (i % 3) * 2,
}));

const BURST_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

const after = (seconds: number): React.CSSProperties => ({
  animationDelay: `${seconds}s`,
});

function Star({ size, className }: { size: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
    >
      <path d="M12 0c1 7.5 4.5 11 12 12-7.5 1-11 4.5-12 12-1-7.5-4.5-11-12-12 7.5-1 11-4.5 12-12Z" />
    </svg>
  );
}

/** Moves with the pointer by `depth` pixels, and bobs gently on its own. */
function Floating({
  depth,
  delay = 0,
  className,
  children,
}: {
  depth: number;
  delay?: number;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`absolute ${styles.layer} ${className}`}
      style={{ "--depth": depth } as React.CSSProperties}
    >
      <div className={styles.float} style={after(delay)}>
        {children}
      </div>
    </div>
  );
}

function Background() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className={`absolute -left-1/4 -top-1/4 h-3/4 w-3/4 rounded-full bg-[radial-gradient(closest-side,rgba(129,140,248,0.45),transparent)] ${styles.glow}`}
      />
      <div
        className={`absolute -bottom-1/4 -right-1/4 h-3/4 w-full rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.7),transparent)] ${styles.glow}`}
        style={after(-8)}
      />

      <div className={`absolute inset-0 ${styles.orbits}`}>
        <div className="absolute left-1/2 top-[62%] h-0 w-0">
          <div
            className={`absolute -left-[300px] -top-[300px] h-[600px] w-[600px] rounded-full border border-white/15 ${styles.orbit}`}
          >
            <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300" />
            <span className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-white" />
          </div>
          <div
            className={`absolute -left-[400px] -top-[400px] h-[800px] w-[800px] rounded-full border border-dashed border-white/10 ${styles.orbitReverse}`}
          >
            <span className="absolute left-0 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-300" />
            <span className="absolute right-0 top-1/2 h-3 w-3 -translate-y-1/2 translate-x-1/2 rounded-full bg-white/80" />
          </div>
        </div>
      </div>

      {STARS.map((star) => (
        <span
          key={`${star.left}-${star.top}`}
          className="absolute text-white"
          style={{ left: star.left, top: star.top }}
        >
          <span
            className={`block ${styles.twinkle}`}
            style={after(-star.delay)}
          >
            <Star size={star.size} />
          </span>
        </span>
      ))}
    </div>
  );
}

function PortfolioCard() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-2xl shadow-brand-900/50">
      <div className="flex h-9 items-center gap-1.5 border-b border-slate-100 px-4">
        <span className="h-2 w-2 rounded-full bg-slate-200" />
        <span className="h-2 w-2 rounded-full bg-slate-200" />
        <span className="h-2 w-2 rounded-full bg-slate-200" />
        <span className="ml-3 text-[11px] text-slate-500">/p/alex-morgan</span>
      </div>
      <div className="space-y-5 p-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 shrink-0 rounded-full bg-slate-100">
            <div
              className={`flex h-full w-full items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white ${styles.pop}`}
              style={after(2.8)}
            >
              AM
            </div>
          </div>
          <div>
            <div
              className={`text-xl font-extrabold tracking-tight text-slate-900 ${styles.wipe}`}
              style={after(3.1)}
            >
              Alex Morgan
            </div>
            <div
              className={`text-sm font-medium text-brand-600 ${styles.wipe}`}
              style={after(3.4)}
            >
              Product Designer
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-2 rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full bg-slate-200 ${styles.wipe}`}
              style={after(3.7)}
            />
          </div>
          <div className="h-2 w-4/5 rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full bg-slate-200 ${styles.wipe}`}
              style={after(3.9)}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 overflow-hidden rounded-xl bg-brand-100">
            <svg
              viewBox="0 0 160 96"
              preserveAspectRatio="xMidYMax slice"
              className="h-full w-full"
            >
              <g
                className={`[transform-box:fill-box] [transform-origin:center] ${styles.pop}`}
                style={after(4.5)}
              >
                <circle cx="116" cy="30" r="12" className="fill-amber-300" />
              </g>
              <path
                d="M40 96 L92 40 L150 96 Z"
                className={`fill-brand-300 [transform-box:fill-box] ${styles.grow}`}
                style={after(4.1)}
              />
              <path
                d="M84 96 L124 58 L168 96 Z"
                className={`fill-brand-500 [transform-box:fill-box] ${styles.grow}`}
                style={after(4.3)}
              />
            </svg>
          </div>
          <div className="flex h-24 items-end gap-1.5 rounded-xl bg-amber-100 p-3">
            {["h-1/3", "h-1/2", "h-2/3", "h-full"].map((height, i) => (
              <div
                key={height}
                className={`flex-1 rounded bg-amber-400 ${height} ${styles.grow}`}
                style={after(4.4 + i * 0.15)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ResumeCard() {
  return (
    <div className="relative w-32 -rotate-6 space-y-2 overflow-hidden rounded-xl bg-white p-4 shadow-xl shadow-brand-900/50">
      <div className="text-[11px] font-semibold text-slate-700">resume.pdf</div>
      <div className="h-1.5 w-3/4 rounded-full bg-slate-300" />
      <div className="h-1.5 rounded-full bg-slate-200" />
      <div className="h-1.5 rounded-full bg-slate-200" />
      <div className="h-1.5 w-2/3 rounded-full bg-slate-200" />
      <div className="h-1.5 w-1/2 rounded-full bg-slate-300" />
      <div className="h-1.5 rounded-full bg-slate-200" />
      <div className="h-1.5 w-5/6 rounded-full bg-slate-200" />
      <div
        className={`absolute inset-x-0 -top-2 !mt-0 h-8 border-b-2 border-brand-500 bg-gradient-to-t from-brand-400/40 to-transparent ${styles.scan}`}
      />
    </div>
  );
}

function Scene() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-lg pb-14">
      <div
        className={`ml-14 ${styles.layer}`}
        style={{ "--depth": 6 } as React.CSSProperties}
      >
        <PortfolioCard />
      </div>

      <Floating depth={14} className="bottom-0 left-0">
        <ResumeCard />
      </Floating>

      {SPARKS.map((spark) => (
        <span
          key={spark.delay}
          className={`absolute bottom-36 left-14 rounded-full bg-amber-300 shadow-[0_0_10px_3px_rgba(252,211,77,0.7)] ${styles.spark}`}
          style={{
            width: spark.size,
            height: spark.size,
            offsetPath: `path("${spark.path}")`,
            ...after(spark.delay),
          }}
        />
      ))}

      {/* Small floating pieces around the page */}
      <Floating depth={26} delay={-2} className="-top-10 left-0">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-300 text-xl font-extrabold text-slate-900 shadow-lg shadow-brand-900/40">
          Aa
        </div>
      </Floating>

      <Floating depth={22} delay={-4} className="-right-5 top-24">
        <div className="flex flex-col gap-1.5 rounded-full bg-white p-2 shadow-lg shadow-brand-900/40">
          <span className="h-5 w-5 rounded-full bg-brand-600" />
          <span className="h-5 w-5 rounded-full bg-amber-400" />
          <span className="h-5 w-5 rounded-full bg-emerald-500" />
          <span className="h-5 w-5 rounded-full bg-slate-900" />
        </div>
      </Floating>

      <Floating depth={18} delay={-1} className="-top-5 right-8">
        <div className="relative">
          <div
            className={`flex items-center gap-2 rounded-full bg-white py-2 pl-2 pr-4 text-sm font-semibold text-slate-900 shadow-lg shadow-brand-900/40 ${styles.pop}`}
            style={after(5.2)}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
            Published
          </div>
          {BURST_ANGLES.map((angle) => (
            <span
              key={angle}
              className={`absolute left-1/2 top-1/2 text-amber-300 ${styles.burst}`}
              style={
                {
                  "--angle": `${angle}deg`,
                  ...after(5.3),
                } as React.CSSProperties
              }
            >
              <Star size={12} />
            </span>
          ))}
        </div>
      </Floating>

      <Floating depth={24} delay={-3} className="bottom-6 right-6">
        <div
          className={`flex items-center gap-2 rounded-full bg-slate-900 py-2.5 pl-3 pr-4 text-sm font-semibold text-white shadow-lg shadow-brand-900/40 ${styles.pop}`}
          style={after(6.2)}
        >
          <Eye className="h-4 w-4 text-amber-300" />
          New visitor
        </div>
      </Floating>
    </div>
  );
}

/** Animated right-hand panel of the auth pages. Hidden below `lg`. */
export function MagicPanel({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const ref = useRef<HTMLElement>(null);

  // Written straight to CSS variables so pointer moves never re-render React.
  const setPointer = (x: number, y: number) => {
    ref.current?.style.setProperty("--px", x.toFixed(3));
    ref.current?.style.setProperty("--py", y.toFixed(3));
  };

  return (
    <aside
      ref={ref}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        setPointer(
          ((e.clientX - box.left) / box.width) * 2 - 1,
          ((e.clientY - box.top) / box.height) * 2 - 1,
        );
      }}
      onPointerLeave={() => setPointer(0, 0)}
      className={`relative m-3 hidden flex-col justify-center gap-16 overflow-hidden rounded-3xl bg-brand-600 px-10 py-14 lg:flex xl:px-16 ${styles.panel}`}
    >
      <Background />
      <div className="relative mx-auto w-full max-w-lg">
        <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-tight text-white xl:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-md leading-relaxed text-brand-100">
          {subtitle}
        </p>
      </div>
      <Scene />
    </aside>
  );
}
