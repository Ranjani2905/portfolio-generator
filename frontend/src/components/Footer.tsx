import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 mt-auto border-t border-slate-200 bg-white no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-bold text-slate-900">Portfolia AI</span>
            </Link>
            <p className="text-sm text-slate-500">
              Your Resume. Your Story. Your Portfolio. Transform static resumes
              into interactive, customizable portfolios without writing code.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Product
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/features" className="hover:text-brand-600">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/templates" className="hover:text-brand-600">
                  10 Templates
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-brand-600">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-brand-600">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/create" className="hover:text-brand-600">
                  Create Portfolio
                </Link>
              </li>
              <li>
                <Link href="/resumes/upload" className="hover:text-brand-600">
                  Upload Resume
                </Link>
              </li>
              <li>
                <Link href="/p/aarav-mehta" className="hover:text-brand-600">
                  Live Example Portfolio
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brand-600">
                  About & Privacy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Trust & AI Ethics
            </h3>
            <p className="mt-3 text-sm text-slate-500">
              Your uploaded resumes remain private. Portfolia AI never invents
              qualifications or publishes unapproved personal contact details.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Portfolia AI. Built with Next.js.</p>
          <p>Understand • Create • Customize • Showcase</p>
        </div>
      </div>
    </footer>
  );
}
