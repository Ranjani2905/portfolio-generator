"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import QRCode from "qrcode";
import { apiFetch, resolveAssetUrl } from "@/lib/api";
import {
  Monitor,
  Tablet,
  Smartphone,
  Save,
  Globe,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Undo2,
  Redo2,
  Upload,
  Check,
  Copy,
  ExternalLink,
  History,
  FileEdit,
  Loader2,
  X,
} from "lucide-react";
import {
  PortfolioData,
  PortfolioDataSchema,
  PortfolioSettings,
  PortfolioSettingsSchema,
  SECTION_LABELS,
  SectionKey,
} from "@/lib/portfolio-schema";
import { TEMPLATES_CATALOG } from "@/lib/templates-catalog";
import { PortfolioRenderer } from "@/components/templates/PortfolioRenderer";

interface PortfolioVersionItem {
  id: string;
  versionNum: number;
  label: string;
  templateId: string;
  createdAt: string;
}

export default function PortfolioEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const portfolioId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("All changes saved");

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("DRAFT");
  const [isPublic, setIsPublic] = useState(false);
  const [approvalGiven, setApprovalGiven] = useState(false);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [showResumeDl, setShowResumeDl] = useState(true);
  const [enableChatbot, setEnableChatbot] = useState(true);

  const [templateId, setTemplateId] = useState("minimal-professional");
  const [data, setData] = useState<PortfolioData | null>(null);
  const [settings, setSettings] = useState<PortfolioSettings | null>(null);
  const [versions, setVersions] = useState<PortfolioVersionItem[]>([]);

  // Undo / Redo history stacks
  const [undoStack, setUndoStack] = useState<
    { data: PortfolioData; settings: PortfolioSettings; templateId: string }[]
  >([]);
  const [redoStack, setRedoStack] = useState<
    { data: PortfolioData; settings: PortfolioSettings; templateId: string }[]
  >([]);

  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">(
    "desktop"
  );
  const [rightTab, setRightTab] = useState<"publish" | "versions">("publish");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [restoringVersionId, setRestoringVersionId] = useState<string | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function loadPortfolio() {
    const meRes = await apiFetch("/api/auth/me");
    if (!meRes.ok) {
      router.push("/login");
      return;
    }
    const res = await apiFetch(`/api/portfolios/${portfolioId}`);
    if (!res.ok) {
      router.push("/dashboard");
      return;
    }
    const { portfolio: p } = await res.json();
    setTitle(p.title);
    setSlug(p.slug);
    setStatus(p.status);
    setIsPublic(p.isPublic);
    setApprovalGiven(p.approvalGiven);
    setSeoTitle(p.seoTitle || p.title);
    setSeoDescription(p.seoDescription || "");
    setShowResumeDl(p.showResumeDl);
    setEnableChatbot(p.enableChatbot);
    setTemplateId(p.templateId);
    setData(PortfolioDataSchema.parse(JSON.parse(p.contentJson)));
    setSettings(PortfolioSettingsSchema.parse(JSON.parse(p.settingsJson)));
    setVersions(p.versions || []);
    setLoading(false);
  }

  useEffect(() => {
    loadPortfolio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolioId]);

  useEffect(() => {
    if (!slug) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    QRCode.toDataURL(`${origin}/p/${slug}`, { width: 180, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [slug]);

  function pushSnapshot() {
    if (!data || !settings) return;
    setUndoStack((prev) => [
      ...prev.slice(-14),
      { data, settings, templateId },
    ]);
    setRedoStack([]);
    setSaveStatus("Unsaved changes");
  }

  function handleUndo() {
    if (undoStack.length === 0 || !data || !settings) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, { data, settings, templateId }]);
    setUndoStack((u) => u.slice(0, -1));
    setData(prev.data);
    setSettings(prev.settings);
    setTemplateId(prev.templateId);
    setSaveStatus("Unsaved changes");
  }

  function handleRedo() {
    if (redoStack.length === 0 || !data || !settings) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, { data, settings, templateId }]);
    setRedoStack((r) => r.slice(0, -1));
    setData(next.data);
    setSettings(next.settings);
    setTemplateId(next.templateId);
    setSaveStatus("Unsaved changes");
  }

  async function saveChanges(versionLabel?: string): Promise<boolean> {
    if (!data || !settings || saving) return false;
    setSaving(true);
    setSaveStatus("Saving...");
    try {
      const res = await apiFetch(`/api/portfolios/${portfolioId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          templateId,
          content: data,
          settings,
          seoTitle,
          seoDescription,
          showResumeDl,
          enableChatbot,
          ...(versionLabel ? { saveVersionLabel: versionLabel } : {}),
        }),
      });
      if (res.ok) {
        setSaveStatus("All changes saved");
        if (versionLabel) await loadPortfolio();
        return true;
      } else {
        setSaveStatus("Save failed");
        return false;
      }
    } finally {
      setSaving(false);
    }
  }

  async function switchTemplate(nextTplId: string) {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === nextTplId);
    if (!tpl || !settings) return;
    pushSnapshot();
    setTemplateId(nextTplId);
    setSettings({
      ...settings,
      accentColor: tpl.defaultConfig.accentColor,
      fontFamily: tpl.defaultConfig.fontFamily,
      backgroundStyle: tpl.defaultConfig.backgroundStyle,
    });
  }

  function moveSection(index: number, direction: -1 | 1) {
    if (!settings) return;
    const nextOrder = [...settings.sectionOrder];
    const target = index + direction;
    if (target < 0 || target >= nextOrder.length) return;
    pushSnapshot();
    [nextOrder[index], nextOrder[target]] = [nextOrder[target], nextOrder[index]];
    setSettings({ ...settings, sectionOrder: nextOrder });
  }

  function toggleSectionVisibility(key: SectionKey) {
    if (!settings) return;
    pushSnapshot();
    const hidden = new Set(settings.hiddenSections);
    if (hidden.has(key)) hidden.delete(key);
    else hidden.add(key);
    setSettings({ ...settings, hiddenSections: Array.from(hidden) });
  }

  async function handleProfileImageUpload(file: File) {
    if (!data || uploadingImage) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "PROFILE_IMAGE");
      const res = await apiFetch(`/api/portfolios/${portfolioId}/assets`, {
        method: "POST",
        body: fd,
      });
      if (res.ok) {
        const json = await res.json();
        pushSnapshot();
        setData({
          ...data,
          personal: {
            ...data.personal,
            profileImage: resolveAssetUrl(json.url),
          },
        });
      }
    } finally {
      setUploadingImage(false);
    }
  }

  async function checkSlug(candidate: string) {
    setSlug(candidate);
    const res = await apiFetch(
      `/api/public/portfolios/check-slug?slug=${encodeURIComponent(
        candidate
      )}&excludeId=${portfolioId}`
    );
    if (res.ok) {
      const json = await res.json();
      setSlugAvailable(json.available);
    }
  }

  async function handlePublish() {
    if (publishing || saving) return;
    setPublishError("");
    setPublishing(true);
    try {
      await saveChanges();
      const res = await apiFetch(`/api/portfolios/${portfolioId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          isPublic: true,
          approvalGiven: true,
          seoTitle,
          seoDescription,
          showResumeDl,
          enableChatbot,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPublishError(json.error || "Unable to publish.");
        return;
      }
      setStatus("PUBLISHED");
      setIsPublic(true);
      setApprovalGiven(true);
      setSlug(json.portfolio.slug);
      setPublishModalOpen(true);
    } finally {
      setPublishing(false);
    }
  }

  async function handleUnpublish() {
    if (unpublishing) return;
    setUnpublishing(true);
    try {
      const res = await apiFetch(`/api/portfolios/${portfolioId}/unpublish`, {
        method: "POST",
      });
      if (res.ok) {
        setStatus("DRAFT");
        setIsPublic(false);
      }
    } finally {
      setUnpublishing(false);
    }
  }

  async function restoreVersion(versionId: string) {
    if (restoringVersionId) return;
    setRestoringVersionId(versionId);
    try {
      const res = await apiFetch(`/api/portfolios/${portfolioId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restoreVersionId: versionId }),
      });
      if (res.ok) {
        await loadPortfolio();
        setSaveStatus("Restored saved version");
      }
    } finally {
      setRestoringVersionId(null);
    }
  }

  if (loading || !data || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
          <span className="text-sm font-semibold">Loading Portfolio Editor...</span>
        </div>
      </div>
    );
  }

  const publicUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/p/${slug}`
      : `/p/${slug}`;

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 shrink-0 border-b border-slate-200 bg-white px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            ← Dashboard
          </Link>
          <Link
            href={`/portfolios/${portfolioId}/review`}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            <FileEdit className="h-3.5 w-3.5" />
            Edit Content
          </Link>
          <span className="hidden md:inline text-xs text-slate-400">
            {saveStatus}
          </span>
        </div>

        {/* Viewport Switcher */}
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            onClick={() => setDevice("desktop")}
            title="Desktop preview"
            className={`rounded p-1.5 ${
              device === "desktop"
                ? "bg-white text-brand-600 shadow-sm"
                : "text-slate-500"
            }`}
          >
            <Monitor className="h-4 w-4" />
          </button>
          <button
            onClick={() => setDevice("tablet")}
            title="Tablet preview"
            className={`rounded p-1.5 ${
              device === "tablet"
                ? "bg-white text-brand-600 shadow-sm"
                : "text-slate-500"
            }`}
          >
            <Tablet className="h-4 w-4" />
          </button>
          <button
            onClick={() => setDevice("mobile")}
            title="Mobile preview"
            className={`rounded p-1.5 ${
              device === "mobile"
                ? "bg-white text-brand-600 shadow-sm"
                : "text-slate-500"
            }`}
          >
            <Smartphone className="h-4 w-4" />
          </button>
        </div>

        {/* Undo, Redo, Save, Publish */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            title="Undo"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-30 hover:bg-slate-50"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            title="Redo"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-30 hover:bg-slate-50"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => saveChanges("Manual Snapshot")}
            disabled={saving || publishing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saving ? "Saving..." : "Save"}
          </button>
          <button
            onClick={handlePublish}
            disabled={publishing || saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {publishing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Globe className="h-3.5 w-3.5" />
            )}
            {publishing
              ? "Publishing..."
              : status === "PUBLISHED"
                ? "Update Live"
                : "Publish"}
          </button>
        </div>
      </header>

      {/* 3-Panel Editor Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left Panel: Templates, Colors, Fonts, Section Order */}
        <aside className="lg:col-span-3 border-r border-slate-200 bg-white overflow-y-auto p-4 space-y-6">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Template ({TEMPLATES_CATALOG.length})
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES_CATALOG.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => switchTemplate(tpl.id)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    templateId === tpl.id
                      ? "border-brand-600 bg-brand-50/70"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      style={{ backgroundColor: tpl.previewAccent }}
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                    />
                    <span className="text-xs font-semibold text-slate-800 line-clamp-1">
                      {tpl.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Colors &amp; Typography
            </h2>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700">
                Accent Color
              </label>
              <div className="flex items-center gap-2">
                {[
                  "#4f46e5",
                  "#1e293b",
                  "#0d9488",
                  "#e11d48",
                  "#ea580c",
                  "#a855f7",
                ].map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      pushSnapshot();
                      setSettings({ ...settings, accentColor: c });
                    }}
                    style={{ backgroundColor: c }}
                    className={`h-5 w-5 rounded-full border-2 ${
                      settings.accentColor === c
                        ? "border-slate-900 scale-110"
                        : "border-white"
                    }`}
                  />
                ))}
                <input
                  type="color"
                  value={settings.accentColor}
                  onChange={(e) => {
                    pushSnapshot();
                    setSettings({ ...settings, accentColor: e.target.value });
                  }}
                  className="h-6 w-6 rounded border-0 cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Font Style
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["sans", "serif", "mono"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => {
                      pushSnapshot();
                      setSettings({ ...settings, fontFamily: f });
                    }}
                    className={`rounded-lg border py-1.5 text-xs font-semibold capitalize ${
                      settings.fontFamily === f
                        ? "border-brand-600 bg-brand-50 text-brand-700"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Profile Photo
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleProfileImageUpload(f);
                }}
              />
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => fileInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {uploadingImage ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                {uploadingImage ? "Uploading..." : "Upload Profile Image"}
              </button>
            </div>
          </div>

          {/* Section Order & Visibility */}
          <div className="border-t border-slate-100 pt-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Sections &amp; Order
            </h2>
            <div className="space-y-1.5">
              {settings.sectionOrder.map((key, idx) => {
                const hidden = settings.hiddenSections.includes(key);
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  >
                    <span
                      className={`font-medium ${
                        hidden ? "text-slate-400 line-through" : "text-slate-800"
                      }`}
                    >
                      {SECTION_LABELS[key]}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === settings.sectionOrder.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => toggleSectionVisibility(key)}
                        className="p-1 text-slate-500 hover:text-brand-600"
                        title={hidden ? "Show section" : "Hide section"}
                      >
                        {hidden ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Center Panel: Live Responsive Preview */}
        <main className="lg:col-span-6 overflow-auto p-4 sm:p-6 flex justify-center items-start bg-slate-200/70">
          <div
            className={`bg-white shadow-2xl rounded-2xl overflow-hidden transition-all duration-300 border border-slate-300 ${
              device === "mobile"
                ? "w-[390px]"
                : device === "tablet"
                ? "w-[768px] max-w-full"
                : "w-full"
            }`}
          >
            <PortfolioRenderer
              templateId={templateId}
              data={data}
              settings={settings}
              showResumeDownload={showResumeDl}
            />
          </div>
        </main>

        {/* Right Panel: Publishing, SEO, QR & Version History */}
        <aside className="lg:col-span-3 border-l border-slate-200 bg-white overflow-y-auto p-4 space-y-5">
          <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              onClick={() => setRightTab("publish")}
              className={`flex-1 rounded-lg py-1.5 ${
                rightTab === "publish"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Publish &amp; SEO
            </button>
            <button
              onClick={() => setRightTab("versions")}
              className={`flex-1 rounded-lg py-1.5 inline-flex items-center justify-center gap-1 ${
                rightTab === "versions"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              <History className="h-3.5 w-3.5" /> Versions
            </button>
          </div>

          {rightTab === "publish" ? (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between">
                <span className="font-semibold text-slate-700">Status</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-bold ${
                    status === "PUBLISHED" && isPublic
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {status === "PUBLISHED" ? "Published" : "Draft"}
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Public URL Slug
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 overflow-hidden">
                  <span className="bg-slate-100 px-2.5 py-2 text-slate-500">
                    /p/
                  </span>
                  <input
                    value={slug}
                    onChange={(e) => checkSlug(e.target.value)}
                    className="flex-1 px-2.5 py-2 text-xs focus:outline-none"
                  />
                </div>
                {slugAvailable !== null && (
                  <p
                    className={`mt-1 text-[11px] font-medium ${
                      slugAvailable ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {slugAvailable ? "URL slug is available" : "Slug already taken"}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  SEO Title
                </label>
                <input
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  SEO Description
                </label>
                <textarea
                  rows={3}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showResumeDl}
                    onChange={(e) => setShowResumeDl(e.target.checked)}
                  />
                  <span>Show &quot;Save PDF&quot; button on portfolio</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableChatbot}
                    onChange={(e) => setEnableChatbot(e.target.checked)}
                  />
                  <span>Enable AI Portfolio Visitor Chatbot</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-900">
                  <input
                    type="checkbox"
                    checked={approvalGiven}
                    onChange={(e) => setApprovalGiven(e.target.checked)}
                  />
                  <span>I have reviewed &amp; approved all content</span>
                </label>
              </div>

              {publishError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-rose-700">
                  {publishError}
                </div>
              )}

              <button
                type="button"
                onClick={handlePublish}
                disabled={publishing || saving}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                {publishing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {publishing
                  ? "Publishing..."
                  : status === "PUBLISHED"
                    ? "Save & Republish"
                    : "Publish Portfolio"}
              </button>

              {status === "PUBLISHED" && (
                <>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/p/${slug}`}
                      target="_blank"
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-300 bg-emerald-50 py-2 font-semibold text-emerald-700"
                    >
                      Open Live <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleUnpublish}
                      disabled={unpublishing}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                      {unpublishing && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                      {unpublishing ? "Unpublishing..." : "Unpublish"}
                    </button>
                  </div>

                  {qrDataUrl && (
                    <div className="rounded-xl border border-slate-200 p-3 text-center space-y-2">
                      <img
                        src={qrDataUrl}
                        alt="Portfolio QR Code"
                        className="mx-auto h-32 w-32"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(publicUrl);
                          setCopiedUrl(true);
                          setTimeout(() => setCopiedUrl(false), 2000);
                        }}
                        className="inline-flex items-center gap-1 text-brand-600 font-semibold"
                      >
                        {copiedUrl ? (
                          <>
                            <Check className="h-3.5 w-3.5" /> Copied URL
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> Copy Shareable URL
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              {versions.length === 0 ? (
                <p className="text-slate-400">No saved snapshots yet.</p>
              ) : (
                versions.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl border border-slate-200 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-800">
                      <span>
                        v{v.versionNum} · {v.label}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {new Date(v.createdAt).toLocaleString()}
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(restoringVersionId)}
                      onClick={() => restoreVersion(v.id)}
                      className="mt-1 inline-flex items-center gap-1 text-brand-600 font-semibold hover:underline disabled:opacity-50"
                    >
                      {restoringVersionId === v.id && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                      {restoringVersionId === v.id
                        ? "Restoring..."
                        : "Restore this version"}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Published Confirmation Modal */}
      {publishModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-center">
            <div className="flex justify-end">
              <button onClick={() => setPublishModalOpen(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Check className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              Your Portfolio is Live!
            </h3>
            <p className="text-sm text-slate-600">
              Share your unique portfolio URL or QR code with recruiters and
              clients.
            </p>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-mono text-slate-800 break-all">
              {publicUrl}
            </div>
            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt="QR Code"
                className="mx-auto h-36 w-36 rounded-lg border border-slate-200 p-1"
              />
            )}
            <div className="flex gap-2">
              <Link
                href={`/p/${slug}`}
                target="_blank"
                className="flex-1 rounded-xl bg-brand-600 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
              >
                View Published Site
              </Link>
              <Link
                href={`/portfolios/${portfolioId}/analytics`}
                className="flex-1 rounded-xl border border-slate-300 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                View Analytics
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
