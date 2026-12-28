import fs from "fs/promises";
import os from "os";
import path from "path";
import crypto from "crypto";

export const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_RESUME_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
]);

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

const STORAGE_ROOT = process.env.VERCEL
  ? path.join(os.tmpdir(), "portfolia-storage", "uploads")
  : path.join(process.cwd(), "storage", "uploads");

export type DetectedFileKind = "PDF" | "DOCX" | "PNG" | "JPEG" | "WEBP" | "UNKNOWN";

/**
 * Inspects actual binary magic bytes to ensure the file content matches
 * its declared extension and MIME type (Section 14 File Security).
 */
export function detectMagicBytes(buffer: Buffer): DetectedFileKind {
  if (buffer.length < 4) return "UNKNOWN";

  // %PDF
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46
  ) {
    return "PDF";
  }

  // PK\x03\x04 (ZIP container used by DOCX)
  if (
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04
  ) {
    return "DOCX";
  }

  // \x89PNG
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "PNG";
  }

  // JPEG \xFF\xD8\xFF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "JPEG";
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "WEBP";
  }

  return "UNKNOWN";
}

export function validateResumeFile(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): { valid: true; kind: "PDF" | "DOCX" | "PNG" | "JPEG"; ext: string } | { valid: false; error: string } {
  if (buffer.length === 0) {
    return { valid: false, error: "The uploaded file is empty." };
  }
  if (buffer.length > MAX_RESUME_SIZE_BYTES) {
    return {
      valid: false,
      error: `File exceeds the maximum allowed size of ${MAX_RESUME_SIZE_BYTES / (1024 * 1024)} MB.`,
    };
  }

  const ext = path.extname(fileName).toLowerCase();
  const validExt = [".pdf", ".docx", ".png", ".jpg", ".jpeg"].includes(ext);
  if (!validExt) {
    return {
      valid: false,
      error: "Unsupported file extension. Please upload a PDF, DOCX, PNG, or JPG file.",
    };
  }

  if (mimeType && !ALLOWED_RESUME_MIME_TYPES.has(mimeType)) {
    return {
      valid: false,
      error: "Unsupported MIME type. Allowed formats: PDF, DOCX, PNG, JPG.",
    };
  }

  const magicKind = detectMagicBytes(buffer);
  if (ext === ".pdf" && magicKind !== "PDF") {
    return { valid: false, error: "File content does not match a valid PDF document." };
  }
  if (ext === ".docx" && magicKind !== "DOCX") {
    return { valid: false, error: "File content does not match a valid DOCX document." };
  }
  if (ext === ".png" && magicKind !== "PNG") {
    return { valid: false, error: "File content does not match a valid PNG image." };
  }
  if ((ext === ".jpg" || ext === ".jpeg") && magicKind !== "JPEG") {
    return { valid: false, error: "File content does not match a valid JPEG image." };
  }

  if (magicKind === "UNKNOWN" || magicKind === "WEBP") {
    return { valid: false, error: "Unrecognized or unsupported file signature." };
  }

  return { valid: true, kind: magicKind, ext };
}

export function validateImageFile(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): { valid: true; ext: string } | { valid: false; error: string } {
  if (buffer.length === 0) {
    return { valid: false, error: "Uploaded image is empty." };
  }
  if (buffer.length > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: "Image exceeds the 5 MB limit." };
  }
  const ext = path.extname(fileName).toLowerCase();
  if (![".png", ".jpg", ".jpeg", ".webp"].includes(ext)) {
    return { valid: false, error: "Allowed image formats: PNG, JPG, WEBP." };
  }
  if (mimeType && !ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    return { valid: false, error: "Unsupported image MIME type." };
  }
  const magic = detectMagicBytes(buffer);
  if (!["PNG", "JPEG", "WEBP"].includes(magic)) {
    return { valid: false, error: "File content does not match a valid image." };
  }
  return { valid: true, ext };
}

export async function savePrivateFile(
  subdir: "resumes" | "assets",
  ext: string,
  buffer: Buffer
): Promise<{ storedName: string; storagePath: string; fileHash: string }> {
  const dir = path.join(STORAGE_ROOT, subdir);
  await fs.mkdir(dir, { recursive: true });

  const safeExt = ext.replace(/[^a-z0-9.]/gi, "");
  const storedName = `${crypto.randomUUID()}${safeExt}`;
  const storagePath = path.join(dir, storedName);
  const fileHash = crypto.createHash("sha256").update(buffer).digest("hex");

  await fs.writeFile(storagePath, buffer);
  return { storedName, storagePath, fileHash };
}

export async function readPrivateFile(
  subdir: "resumes" | "assets",
  storedName: string
): Promise<Buffer> {
  const safeName = path.basename(storedName);
  const fullPath = path.join(STORAGE_ROOT, subdir, safeName);
  return fs.readFile(fullPath);
}

export async function deletePrivateFile(storagePath: string): Promise<void> {
  try {
    await fs.unlink(storagePath);
  } catch {
    // Ignore if already removed
  }
}
