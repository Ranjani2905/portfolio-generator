import os from "os";
import mammoth from "mammoth";
import type { DetectedFileKind } from "./storage";

export interface AtsCheckResult {
  score: number;
  checks: {
    label: string;
    passed: boolean;
    advice: string;
  }[];
}

export interface ExtractionOutput {
  rawText: string;
  cleanedText: string;
  method: "PDF_TEXT" | "DOCX_MAMMOTH" | "OCR_TESSERACT";
  isScannedFallback: boolean;
  pageCount: number;
  ats: AtsCheckResult;
}

export function evaluateAtsCompatibility(
  rawText: string,
  method: ExtractionOutput["method"]
): AtsCheckResult {
  const normalized = rawText.toLowerCase();
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(rawText);
  const hasPhoneOrLink =
    /(\+?\d[\d\s\-()]{7,}\d)|(linkedin\.com|github\.com|https?:\/\/)/i.test(rawText);
  const hasExperienceHeading = /(experience|employment|work history|career)/i.test(
    normalized
  );
  const hasSkillsHeading = /(skills|technologies|tech stack|competencies)/i.test(
    normalized
  );
  const hasEducationHeading =
    /(education|university|college|school|degree|qualification|b\.s\.|b\.tech|m\.s\.)/i.test(
      normalized
    );
  const wordCount = rawText.trim().split(/\s+/).filter(Boolean).length;
  const reasonableLength = wordCount >= 80 && wordCount <= 1800;
  const textBased = method !== "OCR_TESSERACT";

  const checks = [
    {
      label: "Machine-readable digital text",
      passed: textBased,
      advice: textBased
        ? "Digital text extracted cleanly without needing OCR."
        : "Image/scanned document required OCR; ATS systems prefer selectable PDF or DOCX text.",
    },
    {
      label: "Contact details detected",
      passed: hasEmail && hasPhoneOrLink,
      advice:
        hasEmail && hasPhoneOrLink
          ? "Email and phone or profile links found."
          : "Ensure your email address and at least a phone number or LinkedIn/GitHub URL are clearly listed.",
    },
    {
      label: "Standard Experience section heading",
      passed: hasExperienceHeading,
      advice: hasExperienceHeading
        ? "Experience section heading detected."
        : "Use a clear 'Experience' or 'Work Experience' heading for ATS compatibility.",
    },
    {
      label: "Dedicated Skills section",
      passed: hasSkillsHeading,
      advice: hasSkillsHeading
        ? "Skills section detected."
        : "Include a clear 'Skills' section with grouped keywords.",
    },
    {
      label: "Education section detected",
      passed: hasEducationHeading,
      advice: hasEducationHeading
        ? "Education details detected."
        : "Add a clearly labeled 'Education' section.",
    },
    {
      label: "Optimal word count (80–1,800 words)",
      passed: reasonableLength,
      advice: reasonableLength
        ? `Word count (${wordCount} words) is within the recommended ATS range.`
        : `Word count (${wordCount} words) may be too ${wordCount < 80 ? "brief" : "dense"} for standard ATS parsing.`,
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  return { score, checks };
}

/**
 * Runs OCR on one or more image buffers using a single shared Tesseract worker
 * to avoid per-page worker startup overhead.
 */
async function runImageOcrBatch(buffers: Buffer[]): Promise<string[]> {
  if (buffers.length === 0) return [];
  const { createWorker } = await import("tesseract.js");
  const cachePath = process.env.VERCEL ? os.tmpdir() : process.cwd();
  const worker = await createWorker("eng", 1, { cachePath });
  const results: string[] = [];
  try {
    for (const buffer of buffers) {
      const result = await worker.recognize(buffer);
      const txt = (result.data.text || "").trim();
      if (txt) results.push(txt);
    }
    return results;
  } finally {
    await worker.terminate();
  }
}

async function runImageOcr(buffer: Buffer): Promise<string> {
  const out = await runImageOcrBatch([buffer]);
  return out[0] || "";
}

/**
 * Normalizes raw text from PDF, DOCX, or OCR by fixing ligatures,
 * bullet symbols, hyphenated line wraps, and noisy whitespace while
 * keeping line breaks and genuine content intact.
 */
export function normalizeExtractedText(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/\uFB01/g, "fi")
    .replace(/\uFB02/g, "fl")
    .replace(/\uFB00/g, "ff")
    .replace(/\uFB03/g, "ffi")
    .replace(/\uFB04/g, "ffl")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\u00A0/g, " ")
    .replace(/\r\n?/g, "\n")
    // Rejoin words broken by end-of-line hyphenation (e.g. "develop-\nment")
    .replace(/([a-z])-\n([a-z])/g, "$1$2")
    // Normalize decorative bullet glyphs to a standard bullet prefix
    .replace(/^[\s]*[▪▫●◦‣➢➤❖■□◆◇→·•]\s*/gm, "• ")
    // Strip isolated page footer markers like "Page 1 of 2" or "1 / 2"
    .replace(/^\s*(?:page\s+\d+(?:\s*(?:of|\/)\s*\d+)?)\s*$/gim, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .trim();
}

const INSTRUCTIONAL_PREFIX_RE =
  /^(?:tip|hint|note|guidance|advice|instruction|instructions|reminder|example|optional|nb)\s*[:\-–]/i;

const INSTRUCTIONAL_IMPERATIVE_RE =
  /^(?:include|list|describe|mention|provide|add|insert|replace|delete|remove|enter|write|use|keep|avoid|ensure|check|make sure|remember to|try to|tailor|state|outline|highlight|if you|you can|you should|you may|you don't|you do not|a career objective isn't|this section)\b/i;

const INSTRUCTIONAL_META_WORDS_RE =
  /\b(?:resume|cv|curriculum vitae|employer|employers|recruiter|bullet|dot point|dot-point|key skills|qualifications|referee|referees|reference|references|applying|advertised|essential|section|template|optional|most recent|format|this box|placeholder|your own)\b/i;

const STANDALONE_INSTRUCTION_LINE_RE =
  /^(?:(?:tip|hint|note|guidance|instructions?|sample resume|resume template|template note|delete this)\s*[:\-–]|.*(?:youthcentral\.vic\.gov\.au|for more information on how to write|delete all tips|remove this tip).*$)/i;

function isInstructionalParenthetical(inner: string): boolean {
  const trimmed = inner.trim();
  if (!trimmed) return false;
  if (INSTRUCTIONAL_PREFIX_RE.test(trimmed)) return true;
  if (
    trimmed.length >= 20 &&
    INSTRUCTIONAL_IMPERATIVE_RE.test(trimmed) &&
    INSTRUCTIONAL_META_WORDS_RE.test(trimmed)
  ) {
    return true;
  }
  return false;
}

/**
 * Removes template instructional tips and guidance text (e.g. "(Tip: Include 5-9 key skills...)")
 * while preserving genuine parentheticals like "(Volunteer)", "(Part-time)", "(React, TypeScript)",
 * achievements, and candidate descriptions.
 * Always leaves the caller's original rawText untouched.
 */
export function cleanInstructionalContent(rawText: string): string {
  if (!rawText) return "";

  // 1. Strip multi-line and single-line instructional parentheticals: (...) and [...]
  let cleaned = rawText.replace(/\(([^()]{4,600})\)/g, (full, inner: string) => {
    const collapsed = inner.replace(/\s+/g, " ").trim();
    return isInstructionalParenthetical(collapsed) ? "" : full;
  });

  cleaned = cleaned.replace(/\[([^\[\]]{4,600})\]/g, (full, inner: string) => {
    const collapsed = inner.replace(/\s+/g, " ").trim();
    return isInstructionalParenthetical(collapsed) ? "" : full;
  });

  // 2. Remove standalone instructional lines without dropping valid content lines
  const lines = cleaned.split(/\r?\n/);
  const keptLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.replace(/^[•\-*]\s*/, "").trim();
    if (!trimmed) {
      if (keptLines.length > 0 && keptLines[keptLines.length - 1] !== "") {
        keptLines.push("");
      }
      continue;
    }

    if (STANDALONE_INSTRUCTION_LINE_RE.test(trimmed)) {
      continue;
    }

    // Remove unclosed trailing tip fragments if a PDF line split a tip across pages
    if (
      /^\(?(?:tip|hint|note|guidance)\s*[:\-–]/i.test(trimmed) ||
      (INSTRUCTIONAL_IMPERATIVE_RE.test(trimmed) &&
        INSTRUCTIONAL_META_WORDS_RE.test(trimmed) &&
        !/\b(?:worked|managed|assisted|completed|developed|designed|built|achieved|studying)\b/i.test(
          trimmed
        ))
    ) {
      continue;
    }

    // Clean leftover empty spaces before punctuation after removing inline parentheticals
    const tidied = line
      .replace(/\s{2,}/g, " ")
      .replace(/\s+([,.;:])/g, "$1")
      .trim();

    if (tidied && tidied !== "•") {
      keptLines.push(tidied);
    }
  }

  return keptLines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export interface PreprocessedImage {
  data: Uint8ClampedArray;
  width: number;
  height: number;
  channels: 1;
  skewAngleDeg: number;
  upscaled: boolean;
}

function toGrayscaleLuma(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  channels: 1 | 3 | 4
): Uint8ClampedArray {
  const count = width * height;
  const gray = new Uint8ClampedArray(count);

  if (channels === 1) {
    for (let i = 0; i < count; i++) {
      gray[i] = data[i] ?? 255;
    }
    return gray;
  }

  for (let i = 0; i < count; i++) {
    const idx = i * channels;
    const r = data[idx] ?? 255;
    const g = data[idx + 1] ?? 255;
    const b = data[idx + 2] ?? 255;
    gray[i] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
  }
  return gray;
}

function upscaleGrayscale2x(
  src: Uint8ClampedArray,
  width: number,
  height: number
): { data: Uint8ClampedArray; width: number; height: number } {
  const dstW = width * 2;
  const dstH = height * 2;
  const dst = new Uint8ClampedArray(dstW * dstH);

  for (let y = 0; y < dstH; y++) {
    const sy = Math.min(height - 1, y * 0.5);
    const y0 = Math.floor(sy);
    const y1 = Math.min(height - 1, y0 + 1);
    const fy = sy - y0;

    for (let x = 0; x < dstW; x++) {
      const sx = Math.min(width - 1, x * 0.5);
      const x0 = Math.floor(sx);
      const x1 = Math.min(width - 1, x0 + 1);
      const fx = sx - x0;

      const v00 = src[y0 * width + x0];
      const v10 = src[y0 * width + x1];
      const v01 = src[y1 * width + x0];
      const v11 = src[y1 * width + x1];

      const top = v00 + (v10 - v00) * fx;
      const bot = v01 + (v11 - v01) * fx;
      dst[y * dstW + x] = Math.round(top + (bot - top) * fy);
    }
  }

  return { data: dst, width: dstW, height: dstH };
}

function normalizeContrastAndSharpen(
  gray: Uint8ClampedArray,
  width: number,
  height: number
): Uint8ClampedArray {
  const total = width * height;
  if (total === 0) return gray;

  // Invert dark-background scans so text is dark-on-light for Tesseract
  let sum = 0;
  for (let i = 0; i < total; i++) sum += gray[i];
  const mean = sum / total;
  const working = new Uint8ClampedArray(total);
  if (mean < 75) {
    for (let i = 0; i < total; i++) working[i] = 255 - gray[i];
  } else {
    working.set(gray);
  }

  // Compute 2nd and 98th percentile bounds for robust contrast stretching
  const hist = new Uint32Array(256);
  for (let i = 0; i < total; i++) hist[working[i]]++;

  const lowTarget = Math.floor(total * 0.02);
  const highTarget = Math.floor(total * 0.98);
  let acc = 0;
  let pLow = 0;
  let pHigh = 255;

  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= lowTarget) {
      pLow = v;
      break;
    }
  }
  acc = 0;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= highTarget) {
      pHigh = v;
      break;
    }
  }

  const stretched = new Uint8ClampedArray(total);
  const span = pHigh - pLow;
  if (span < 12) {
    stretched.set(working);
  } else {
    const lut = new Uint8ClampedArray(256);
    for (let v = 0; v < 256; v++) {
      const norm = Math.max(0, Math.min(1, (v - pLow) / span));
      // Mild gamma push darkens faint low-DPI ink while keeping paper background clean white
      const boosted = Math.pow(norm, 1.12);
      lut[v] = Math.round(boosted * 255);
    }
    for (let i = 0; i < total; i++) {
      stretched[i] = lut[working[i]];
    }
  }

  if (width < 3 || height < 3) return stretched;

  // Light 3x3 unsharp pass to crisp blurry low-DPI glyph edges
  const out = new Uint8ClampedArray(stretched);
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      const center = stretched[idx];
      const neighbors =
        (stretched[idx - 1] +
          stretched[idx + 1] +
          stretched[idx - width] +
          stretched[idx + width]) *
        0.25;
      const sharpened = Math.round(center + 0.25 * (center - neighbors));
      out[idx] = sharpened < 0 ? 0 : sharpened > 255 ? 255 : sharpened;
    }
  }

  return out;
}

function computeOtsuThreshold(gray: Uint8ClampedArray): number {
  const hist = new Uint32Array(256);
  for (let i = 0; i < gray.length; i++) hist[gray[i]]++;

  const total = gray.length;
  let sumAll = 0;
  for (let t = 0; t < 256; t++) sumAll += t * hist[t];

  let sumB = 0;
  let wB = 0;
  let maxVar = -1;
  let threshold = 160;

  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;

    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sumAll - sumB) / wF;
    const betweenVar = wB * wF * (mB - mF) * (mB - mF);
    if (betweenVar > maxVar) {
      maxVar = betweenVar;
      threshold = t;
    }
  }
  return threshold;
}

/**
 * Estimates document skew angle (in degrees within [-6, +6]) using horizontal
 * projection profile variance on downsampled ink pixels.
 */
export function estimateSkewAngleDeg(
  gray: Uint8ClampedArray,
  width: number,
  height: number
): number {
  if (width < 40 || height < 40) return 0;

  // Downsample to max ~320px width for fast projection search
  const step = Math.max(1, Math.floor(Math.max(width, height) / 320));
  const sw = Math.floor(width / step);
  const sh = Math.floor(height / step);
  if (sw < 20 || sh < 20) return 0;

  const threshold = Math.min(220, computeOtsuThreshold(gray));
  const inkPoints: { x: number; y: number }[] = [];
  const cx = sw / 2;
  const cy = sh / 2;

  for (let y = 0; y < sh; y++) {
    const srcRow = y * step * width;
    for (let x = 0; x < sw; x++) {
      if (gray[srcRow + x * step] < threshold) {
        inkPoints.push({ x: x - cx, y: y - cy });
      }
    }
  }

  // Need enough ink pixels to form reliable text lines
  if (inkPoints.length < 30 || inkPoints.length > sw * sh * 0.75) {
    return 0;
  }

  const scoreAngle = (deg: number): number => {
    const rad = (deg * Math.PI) / 180;
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);
    const bins = new Uint32Array(sh + 40);
    const offset = Math.floor(cy) + 20;

    for (let i = 0; i < inkPoints.length; i++) {
      const p = inkPoints[i];
      const ry = Math.round(p.x * sin + p.y * cos) + offset;
      if (ry >= 0 && ry < bins.length) {
        bins[ry]++;
      }
    }

    let varianceScore = 0;
    for (let i = 0; i < bins.length; i++) {
      const c = bins[i];
      varianceScore += c * c;
    }
    return varianceScore;
  };

  const zeroScore = scoreAngle(0);
  let bestAngle = 0;
  let bestScore = zeroScore;

  // Coarse search: -6° to +6° in 0.5° increments
  for (let deg = -6; deg <= 6; deg += 0.5) {
    if (deg === 0) continue;
    const s = scoreAngle(deg);
    if (s > bestScore) {
      bestScore = s;
      bestAngle = deg;
    }
  }

  // Fine search around best coarse angle in 0.2° increments
  const coarseBest = bestAngle;
  for (let deg = coarseBest - 0.4; deg <= coarseBest + 0.41; deg += 0.2) {
    const rounded = Math.round(deg * 10) / 10;
    if (rounded === 0) continue;
    const s = scoreAngle(rounded);
    if (s > bestScore) {
      bestScore = s;
      bestAngle = rounded;
    }
  }

  // Only apply deskew when tilt is meaningful and clearly improves horizontal line alignment
  if (Math.abs(bestAngle) < 0.6 || bestScore < zeroScore * 1.04) {
    return 0;
  }

  // Return counter-rotation angle needed to level the scan
  return bestAngle;
}

function rotateGrayscale(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  angleDeg: number
): Uint8ClampedArray {
  if (Math.abs(angleDeg) < 0.5) return src;

  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const cx = width / 2;
  const cy = height / 2;
  const dst = new Uint8ClampedArray(width * height);
  dst.fill(255);

  for (let y = 0; y < height; y++) {
    const dy = y - cy;
    const dstRow = y * width;
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      // Inverse map from destination (x, y) to source coordinates
      const sx = dx * cos + dy * sin + cx;
      const sy = -dx * sin + dy * cos + cy;

      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      if (x0 < 0 || x0 >= width - 1 || y0 < 0 || y0 >= height - 1) {
        continue;
      }

      const fx = sx - x0;
      const fy = sy - y0;
      const idx = y0 * width + x0;
      const v00 = src[idx];
      const v10 = src[idx + 1];
      const v01 = src[idx + width];
      const v11 = src[idx + width + 1];

      const top = v00 + (v10 - v00) * fx;
      const bot = v01 + (v11 - v01) * fx;
      dst[dstRow + x] = Math.round(top + (bot - top) * fy);
    }
  }

  return dst;
}

/**
 * Applies grayscale luminance conversion, optional 2x upscaling for low-DPI scans,
 * percentile contrast normalization + mild sharpening, and projection-based deskewing
 * prior to Tesseract OCR.
 */
export function preprocessScannedImagePixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  channels: 1 | 3 | 4
): PreprocessedImage {
  let gray = toGrayscaleLuma(data, width, height, channels);
  let curW = width;
  let curH = height;
  let upscaled = false;

  if (curW < 1100 && curW * curH <= 1_800_000) {
    const up = upscaleGrayscale2x(gray, curW, curH);
    gray = up.data;
    curW = up.width;
    curH = up.height;
    upscaled = true;
  }

  const normalized = normalizeContrastAndSharpen(gray, curW, curH);
  const skewAngleDeg = estimateSkewAngleDeg(normalized, curW, curH);
  const deskewed =
    skewAngleDeg !== 0
      ? rotateGrayscale(normalized, curW, curH, skewAngleDeg)
      : normalized;

  return {
    data: deskewed,
    width: curW,
    height: curH,
    channels: 1,
    skewAngleDeg,
    upscaled,
  };
}

/**
 * Encodes raw 1-, 3-, or 4-channel pixel data into a 24-bit uncompressed BMP buffer
 * so tesseract.js can OCR scanned PDFs without native canvas/sharp dependencies.
 */
export function rawPixelImageToBmp(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  channels: 1 | 3 | 4
): Buffer {
  const rowStride = Math.ceil((width * 3) / 4) * 4;
  const pixelArraySize = rowStride * height;
  const fileSize = 54 + pixelArraySize;
  const buf = Buffer.alloc(fileSize);

  buf.write("BM", 0, 2, "ascii");
  buf.writeUInt32LE(fileSize, 2);
  buf.writeUInt32LE(54, 10);

  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(width, 18);
  buf.writeInt32LE(height, 22);
  buf.writeUInt16LE(1, 26);
  buf.writeUInt16LE(24, 28);
  buf.writeUInt32LE(0, 30);
  buf.writeUInt32LE(pixelArraySize, 34);

  for (let y = 0; y < height; y++) {
    const srcRow = height - 1 - y;
    const dstRowOffset = 54 + y * rowStride;
    for (let x = 0; x < width; x++) {
      const srcIdx = (srcRow * width + x) * channels;
      const dstIdx = dstRowOffset + x * 3;
      if (channels === 1) {
        const g = data[srcIdx] ?? 255;
        buf[dstIdx] = g;
        buf[dstIdx + 1] = g;
        buf[dstIdx + 2] = g;
      } else {
        const r = data[srcIdx] ?? 255;
        const g = data[srcIdx + 1] ?? 255;
        const b = data[srcIdx + 2] ?? 255;
        buf[dstIdx] = b;
        buf[dstIdx + 1] = g;
        buf[dstIdx + 2] = r;
      }
    }
  }

  return buf;
}

interface PdfTextItem {
  str?: string;
  transform?: number[];
  width?: number;
  height?: number;
  hasEOL?: boolean;
}

interface PositionedChunk {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hasEOL: boolean;
}

type PdfJsModule = typeof import("pdfjs-dist/legacy/build/pdf.mjs");

const importEsm = new Function("specifier", "return import(specifier)") as <T>(
  specifier: string
) => Promise<T>;

async function loadPdfJs(): Promise<PdfJsModule> {
  try {
    return await import("pdfjs-dist/legacy/build/pdf.mjs");
  } catch (err: unknown) {
    const code = (err as { code?: string } | null)?.code;
    if (code === "ERR_REQUIRE_ESM") {
      return await importEsm<PdfJsModule>("pdfjs-dist/legacy/build/pdf.mjs");
    }
    throw err;
  }
}

function joinChunksIntoLine(chunks: PositionedChunk[]): string {
  if (chunks.length === 0) return "";
  const sorted = [...chunks].sort((a, b) => a.x - b.x);
  let out = sorted[0].text;
  let prevEnd =
    sorted[0].width > 0 ? sorted[0].x + sorted[0].width : sorted[0].x;

  for (let i = 1; i < sorted.length; i++) {
    const cur = sorted[i];
    const prev = sorted[i - 1];
    const hasReliableWidth = prev.width > 0;
    const gap = hasReliableWidth ? cur.x - prevEnd : 4;
    const fontH = Math.max(cur.height || prev.height || 10, 6);

    const endsWithSpace = /\s$/.test(out);
    const startsWithSpace = /^\s/.test(cur.text);

    if (hasReliableWidth && gap > 28 && !endsWithSpace && !startsWithSpace) {
      // Preserve wide visual separation (e.g., left title + right-aligned date)
      out += " | " + cur.text;
    } else if (
      !endsWithSpace &&
      !startsWithSpace &&
      (!hasReliableWidth || gap > Math.max(1.0, fontH * 0.12))
    ) {
      out += " " + cur.text;
    } else {
      out += cur.text;
    }

    prevEnd = cur.width > 0 ? cur.x + cur.width : cur.x;
  }

  return out.replace(/\s{2,}/g, " ").trim();
}

function groupIntoYBands(chunks: PositionedChunk[]): string[] {
  if (chunks.length === 0) return [];
  // Sort top-to-bottom (higher PDF Y first), then left-to-right
  const sorted = [...chunks].sort((a, b) => b.y - a.y || a.x - b.x);
  const bands: { y: number; h: number; items: PositionedChunk[] }[] = [];

  for (const item of sorted) {
    const last = bands[bands.length - 1];
    const tol = last ? Math.max(3.2, Math.min(last.h, item.height || 10) * 0.4) : 3.2;
    if (last && Math.abs(last.y - item.y) <= tol) {
      last.items.push(item);
    } else {
      bands.push({ y: item.y, h: item.height || 10, items: [item] });
    }
  }

  return bands.map((b) => joinChunksIntoLine(b.items)).filter(Boolean);
}

/**
 * Reconstructs page lines in natural reading order, handling both single-column
 * documents (with optional right-aligned dates) and genuine two-column layouts.
 */
export function reconstructPdfPageLines(
  rawItems: PdfTextItem[],
  pageWidth = 612,
  pageHeight = 792
): string[] {
  const chunks: PositionedChunk[] = [];
  const seenPos = new Set<string>();

  for (const raw of rawItems) {
    const text = (raw.str ?? "").replace(/\s+/g, " ");
    if (!text.trim()) continue;
    const x = Number(raw.transform?.[4] ?? 0);
    const y = Number(raw.transform?.[5] ?? 0);
    const width = Number(raw.width ?? 0);
    const height = Math.abs(Number(raw.height ?? raw.transform?.[0] ?? 10)) || 10;

    // Deduplicate overlapping shadow/bold duplicate glyphs at identical coordinates
    const posKey = `${Math.round(x)}:${Math.round(y)}:${text.trim()}`;
    if (seenPos.has(posKey)) continue;
    seenPos.add(posKey);

    chunks.push({
      text: text.trim(),
      x,
      y,
      width,
      height,
      hasEOL: Boolean(raw.hasEOL),
    });
  }

  if (chunks.length === 0) return [];

  // Detect two-column layout in the main body area
  const effectiveWidth = pageWidth > 100 ? pageWidth : 612;
  const minGutter = effectiveWidth * 0.32;
  const maxGutter = effectiveWidth * 0.65;

  let bestGutter: number | null = null;
  let bestScore = -1;

  for (let gx = minGutter; gx <= maxGutter; gx += 12) {
    let crossing = 0;
    let leftCount = 0;
    let rightSubstantiveCount = 0;
    const rightY = new Set<number>();
    const leftY = new Set<number>();

    for (const c of chunks) {
      // Ignore top header band (top 14% of page)
      if (c.y > pageHeight * 0.86) continue;
      const endX = c.x + (c.width || c.text.length * 4.5);
      if (c.x < gx - 4 && endX > gx + 4) {
        crossing++;
      } else if (endX <= gx + 4) {
        leftCount++;
        leftY.add(Math.round(c.y / 6));
      } else if (c.x >= gx - 4) {
        rightY.add(Math.round(c.y / 6));
        // Ignore short right-aligned dates like "2020 - 2022" or "Present"
        if (
          c.text.length >= 10 &&
          !/^(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4}|Present)/i.test(
            c.text
          )
        ) {
          rightSubstantiveCount++;
        }
      }
    }

    if (
      crossing <= 1 &&
      leftCount >= 4 &&
      leftY.size >= 4 &&
      rightY.size >= 4 &&
      rightSubstantiveCount >= 2
    ) {
      const score = leftCount + rightSubstantiveCount - crossing * 10;
      if (score > bestScore) {
        bestScore = score;
        bestGutter = gx;
      }
    }
  }

  if (bestGutter !== null) {
    // Emit full-width header/top lines first, then left column, then right column
    const topBanner: PositionedChunk[] = [];
    const leftCol: PositionedChunk[] = [];
    const rightCol: PositionedChunk[] = [];

    for (const c of chunks) {
      const endX = c.x + (c.width || c.text.length * 4.5);
      if (c.y > pageHeight * 0.86 || (c.x < bestGutter - 4 && endX > bestGutter + 4)) {
        topBanner.push(c);
      } else if (endX <= bestGutter + 4) {
        leftCol.push(c);
      } else {
        rightCol.push(c);
      }
    }

    return [
      ...groupIntoYBands(topBanner),
      ...groupIntoYBands(leftCol),
      ...groupIntoYBands(rightCol),
    ];
  }

  return groupIntoYBands(chunks);
}

async function resolvePdfObj(
  objs: { has: (name: string) => boolean; get: (name: string, cb?: (data: unknown) => void) => unknown },
  name: string
): Promise<{ data?: Uint8ClampedArray; width?: number; height?: number } | null> {
  if (objs.has(name)) {
    return (objs.get(name) as { data?: Uint8ClampedArray; width?: number; height?: number }) || null;
  }
  return await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 1200);
    try {
      objs.get(name, (data: unknown) => {
        clearTimeout(timer);
        resolve((data as { data?: Uint8ClampedArray; width?: number; height?: number }) || null);
      });
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

function deduplicateRepeatedPageEdges(pageLinesList: string[][]): string[][] {
  if (pageLinesList.length <= 1) return pageLinesList;
  const edgeCounts = new Map<string, number>();

  for (const lines of pageLinesList) {
    if (lines.length === 0) continue;
    const edges = [lines[0], lines[lines.length - 1]];
    const seenOnPage = new Set<string>();
    for (const e of edges) {
      const norm = e.trim().toLowerCase();
      if (norm && norm.length <= 80 && !seenOnPage.has(norm)) {
        seenOnPage.add(norm);
        edgeCounts.set(norm, (edgeCounts.get(norm) || 0) + 1);
      }
    }
  }

  const repeated = new Set(
    Array.from(edgeCounts.entries())
      .filter(([, count]) => count >= 2)
      .map(([text]) => text)
  );

  return pageLinesList.map((lines, pageIdx) => {
    if (pageIdx === 0) return lines;
    return lines.filter((line, lineIdx) => {
      const isEdge = lineIdx === 0 || lineIdx === lines.length - 1;
      if (!isEdge) return true;
      return !repeated.has(line.trim().toLowerCase());
    });
  });
}

async function extractTextWithPdfJs(uint8: Uint8Array): Promise<{
  text: string;
  ocrFallbackText: string;
  pageCount: number;
}> {
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({
    data: uint8,
    useSystemFonts: true,
    isEvalSupported: false,
    verbosity: 0,
  } as Parameters<typeof pdfjs.getDocument>[0]);

  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages || 1;
  const perPageLines: string[][] = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    const lines = reconstructPdfPageLines(
      tc.items as PdfTextItem[],
      viewport.width,
      viewport.height
    );
    perPageLines.push(lines);
  }

  const dedupedPages = deduplicateRepeatedPageEdges(perPageLines);
  const pageTexts = dedupedPages
    .map((lines) => lines.join("\n"))
    .filter(Boolean);

  const digitalText = normalizeExtractedText(pageTexts.join("\n\n"));
  const lowDensityMultipage = pageCount >= 2 && digitalText.length / pageCount < 35;

  if (digitalText.length >= 40 && !lowDensityMultipage) {
    return { text: digitalText, ocrFallbackText: "", pageCount };
  }

  // Scanned / image-only / hybrid PDF fallback: extract embedded images and run single-worker OCR
  const imageBuffers: Buffer[] = [];
  const maxPages = Math.min(pageCount, 10);
  const OPS = pdfjs.OPS;

  for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const opList = await page.getOperatorList();

    for (let i = 0; i < opList.fnArray.length; i++) {
      const fn = opList.fnArray[i];
      if (fn !== OPS.paintImageXObject && fn !== OPS.paintInlineImageXObject) {
        continue;
      }

      let imgObj: {
        data?: Uint8ClampedArray;
        width?: number;
        height?: number;
      } | null = null;

      if (fn === OPS.paintInlineImageXObject) {
        imgObj = opList.argsArray[i]?.[0] || null;
      } else {
        const imgName = opList.argsArray[i]?.[0];
        if (typeof imgName === "string") {
          imgObj = await resolvePdfObj(page.objs, imgName);
        }
      }

      if (
        !imgObj ||
        !imgObj.data ||
        !imgObj.width ||
        !imgObj.height ||
        imgObj.width < 100 ||
        imgObj.height < 100
      ) {
        continue;
      }

      const pixelCount = imgObj.width * imgObj.height;
      const detectedChannels = Math.round(imgObj.data.length / pixelCount);
      if (detectedChannels !== 1 && detectedChannels !== 3 && detectedChannels !== 4) {
        continue;
      }

      const preprocessed = preprocessScannedImagePixels(
        imgObj.data,
        imgObj.width,
        imgObj.height,
        detectedChannels
      );

      imageBuffers.push(
        rawPixelImageToBmp(
          preprocessed.data,
          preprocessed.width,
          preprocessed.height,
          preprocessed.channels
        )
      );
    }
  }

  const ocrChunks = await runImageOcrBatch(imageBuffers);
  const combinedOcr = normalizeExtractedText(
    [digitalText, ...ocrChunks].filter(Boolean).join("\n\n")
  );

  return {
    text: digitalText,
    ocrFallbackText: combinedOcr,
    pageCount,
  };
}

export async function extractResumeText(
  buffer: Buffer,
  kind: Exclude<DetectedFileKind, "UNKNOWN" | "WEBP">
): Promise<ExtractionOutput> {
  if (kind === "DOCX") {
    try {
      const result = await mammoth.extractRawText({ buffer });
      const rawText = normalizeExtractedText(result.value || "");
      if (!rawText) {
        throw new Error("No readable text found inside the DOCX file.");
      }
      return {
        rawText,
        cleanedText: cleanInstructionalContent(rawText),
        method: "DOCX_MAMMOTH",
        isScannedFallback: false,
        pageCount: 1,
        ats: evaluateAtsCompatibility(rawText, "DOCX_MAMMOTH"),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to parse DOCX.";
      throw new Error(`DOCX extraction failed: ${message}`);
    }
  }

  if (kind === "PNG" || kind === "JPEG") {
    const rawText = normalizeExtractedText(await runImageOcr(buffer));
    if (!rawText || rawText.length < 15) {
      throw new Error(
        "OCR could not detect legible text in this image. Please upload a clearer scan or a PDF/DOCX resume."
      );
    }
    return {
      rawText,
      cleanedText: cleanInstructionalContent(rawText),
      method: "OCR_TESSERACT",
      isScannedFallback: true,
      pageCount: 1,
      ats: evaluateAtsCompatibility(rawText, "OCR_TESSERACT"),
    };
  }

  // Digital PDF extraction using pdfjs-dist, with OCR fallback for scanned PDFs
  try {
    const uint8 = new Uint8Array(buffer);
    const {
      text: rawText,
      ocrFallbackText,
      pageCount,
    } = await extractTextWithPdfJs(uint8);

    const useOcr =
      rawText.length < 40 || (pageCount >= 2 && rawText.length / pageCount < 35);

    if (useOcr) {
      if (ocrFallbackText.length >= 25) {
        return {
          rawText: ocrFallbackText,
          cleanedText: cleanInstructionalContent(ocrFallbackText),
          method: "OCR_TESSERACT",
          isScannedFallback: true,
          pageCount,
          ats: evaluateAtsCompatibility(ocrFallbackText, "OCR_TESSERACT"),
        };
      }
      if (rawText.length < 25) {
        throw new Error(
          "This PDF appears to be scanned (image-only) and OCR could not extract enough text. Please upload a clearer PNG/JPG scan or a text-based PDF/DOCX."
        );
      }
    }

    return {
      rawText,
      cleanedText: cleanInstructionalContent(rawText),
      method: "PDF_TEXT",
      isScannedFallback: false,
      pageCount,
      ats: evaluateAtsCompatibility(rawText, "PDF_TEXT"),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes("password")) {
      throw new Error(
        "This PDF is password-protected. Please upload an unlocked PDF or DOCX file."
      );
    }
    throw new Error(msg || "Failed to extract text from PDF.");
  }
}
