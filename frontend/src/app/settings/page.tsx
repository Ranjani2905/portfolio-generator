"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Shield, Save, FileText } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { formatBytes, formatRelativeDate } from "@/lib/utils";
import { apiFetch } from "@/lib/api";

interface ResumeRow {
  id: string;
  originalName: string;
  fileSize: number;
  status: string;
  createdAt: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [resumes, setResumes] = useState<ResumeRow[]>([]);
  const [savedMsg, setSavedMsg] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    const meRes = await apiFetch("/api/auth/me");
    if (!meRes.ok) {
      router.push("/login");
      return;
    }
    const { user } = await meRes.json();
    setName(user.name);
    setEmail(user.email);

    const resRes = await apiFetch("/api/resumes");
    if (resRes.ok) {
      const rd = await resRes.json();
      setResumes(rd.resumes || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    const res = await apiFetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (res.ok) {
      setSavedMsg("Profile updated.");
    }
  }

  async function deleteResume(id: string) {
    if (!confirm("Securely delete this uploaded resume file and its extraction?")) {
      return;
    }
    const res = await apiFetch(`/api/resumes/${id}`, { method: "DELETE" });
    if (res.ok) await loadData();
  }

  async function deleteAccount() {
    if (
      !confirm(
        "Delete your entire Portfolia AI account, all uploaded resumes, and all portfolios permanently?"
      )
    ) {
      return;
    }
    const res = await apiFetch("/api/auth/me", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="p-12 text-center text-slate-500">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl w-full px-4 py-10 sm:px-6 space-y-8">
        <h1 className="text-3xl font-bold text-slate-900">Account Settings</h1>

        {/* Profile */}
        <form
          onSubmit={updateProfile}
          className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">Profile</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Full Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email Address
            </label>
            <input
              value={email}
              disabled
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <Save className="h-3.5 w-3.5" /> Save Profile
            </button>
            {savedMsg && (
              <span className="text-xs font-semibold text-emerald-600">
                {savedMsg}
              </span>
            )}
          </div>
        </form>

        {/* Resume Retention & Deletion */}
        <section className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Uploaded Resumes &amp; Data Retention
            </h2>
          </div>
          <p className="text-xs text-slate-600">
            Uploaded resumes are stored privately. Deleting a resume removes the
            original file from disk immediately.
          </p>

          {resumes.length === 0 ? (
            <p className="text-sm text-slate-400">No uploaded resumes stored.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {resumes.map((r) => (
                <div
                  key={r.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 text-sm">
                    <FileText className="h-4 w-4 text-slate-400" />
                    <div>
                      <div className="font-medium text-slate-900">
                        {r.originalName}
                      </div>
                      <div className="text-xs text-slate-400">
                        {formatBytes(r.fileSize)} ·{" "}
                        {formatRelativeDate(r.createdAt)} · {r.status}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteResume(r.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Danger Zone */}
        <section className="rounded-2xl bg-white p-6 border border-rose-200 shadow-sm space-y-3">
          <h2 className="text-lg font-bold text-rose-700">Delete Account</h2>
          <p className="text-xs text-slate-600">
            Permanently remove your account, all stored resume files, and all
            draft or published portfolios.
          </p>
          <button
            onClick={deleteAccount}
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Delete My Account Permanently
          </button>
        </section>
      </main>
    </div>
  );
}
