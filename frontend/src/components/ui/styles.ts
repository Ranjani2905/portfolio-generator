/**
 * Shared class names for the product UI (everything except the portfolio templates).
 * Use these instead of re-typing utility strings so pages stay visually consistent.
 * Sizes are separate from variants: `${BTN_PRIMARY} ${BTN_MD}`.
 */

/** Frosted surface used for every top-level card. Add your own padding. */
export const CARD =
  "rounded-3xl border border-slate-200/90 bg-white/90 backdrop-blur-xl shadow-lg shadow-indigo-950/5";

const BTN_BASE =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold disabled:opacity-50 transition";

/** The main action. Always brand coloured. */
export const BTN_PRIMARY = `tpl-card-gleam ${BTN_BASE} bg-brand-600 text-white shadow-md shadow-brand-600/20 hover:bg-brand-700`;

/** Every other neutral action. */
export const BTN_SECONDARY = `${BTN_BASE} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-400`;

export const BTN_SM = "px-4 py-2 text-xs";
export const BTN_MD = "px-5 py-2.5 text-sm";
export const BTN_LG = "px-6 py-3 text-sm";

/** Field look without horizontal padding, for inputs that hold icons. */
export const INPUT_BASE =
  "w-full rounded-xl border border-slate-300/90 bg-white py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition";

export const INPUT = `${INPUT_BASE} px-3.5`;

/** Denser field for tool panels such as the design editor. */
export const INPUT_COMPACT =
  "w-full rounded-xl border border-slate-300/90 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition";

/** Rounded "back" link shown above page headings. */
export const BACK_PILL =
  "inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300 transition shadow-2xs";

/** Tinted square that holds a card's icon. */
export const ICON_TILE =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-100 bg-brand-50 text-brand-600";
