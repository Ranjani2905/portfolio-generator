import React from "react";
import { Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StudioBackdrop } from "./StudioBackdrop";

/** Page frame shared by every product page: gradient, backdrop, navbar and footer. */
export function PageShell({
  children,
  backdrop = <StudioBackdrop showDoodles />,
  user,
}: {
  children: React.ReactNode;
  backdrop?: React.ReactNode;
  user?: React.ComponentProps<typeof Navbar>["initialUser"];
}) {
  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/55 via-slate-50 to-white">
      {backdrop}
      <Navbar initialUser={user} />
      {children}
      <Footer />
    </div>
  );
}

/** Centred loading card. Render inside PageShell. */
export function PageLoader({ label, hint }: { label: string; hint?: string }) {
  return (
    <div
      role="status"
      className="relative z-10 flex-1 flex items-center justify-center p-12"
    >
      <div className="rounded-3xl border border-slate-200/90 bg-white/85 backdrop-blur-xl px-8 py-10 text-center shadow-lg space-y-3">
        <Loader2 className="h-7 w-7 animate-spin text-brand-600 mx-auto" />
        <div className="text-sm font-semibold text-slate-800">{label}</div>
        {hint && <div className="text-xs text-slate-500">{hint}</div>}
      </div>
    </div>
  );
}

/** Small uppercase label that sits above a heading. */
export function Eyebrow({
  children,
  icon: Icon,
}: {
  children: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700">
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {children}
    </span>
  );
}

/** Gradient emphasis for part of a page heading. */
export function GradientText({ children }: { children: React.ReactNode }) {
  return (
    <span className="landing-gradient-pan bg-gradient-to-r from-brand-600 via-violet-600 to-indigo-500 bg-clip-text text-transparent">
      {children}
    </span>
  );
}

/** Page heading. `lg` for browsing and creation pages, `md` for workspace tools. */
export function PageHeader({
  eyebrow,
  eyebrowIcon,
  title,
  accent,
  subtitle,
  align = "left",
  size = "lg",
}: {
  eyebrow?: string;
  eyebrowIcon?: React.ComponentType<{ className?: string }>;
  title: string;
  accent?: string;
  subtitle?: React.ReactNode;
  align?: "left" | "center";
  size?: "md" | "lg";
}) {
  return (
    <div
      className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}
    >
      {eyebrow && (
        <div className="mb-3">
          <Eyebrow icon={eyebrowIcon}>{eyebrow}</Eyebrow>
        </div>
      )}
      <h1
        className={`text-balance font-extrabold tracking-tight text-slate-900 ${
          size === "lg" ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl"
        }`}
      >
        {title}
        {accent && (
          <>
            {" "}
            <GradientText>{accent}</GradientText>
          </>
        )}
      </h1>
      {subtitle && (
        <p
          className={`text-sm text-slate-600 ${
            size === "lg" ? "mt-3 sm:text-base leading-relaxed" : "mt-1.5"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
