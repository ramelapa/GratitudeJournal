"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { initiateOAuth } from "@/app/lib/google/auth";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      router.replace("/dashboard?code=" + code);
    }
  }, [router]);

  const handleConnect = async () => {
    setLoading(true);
    await initiateOAuth();
    setLoading(false);
  };

  return (
    <main className="space-y-10">
      <section className="grid gap-10 lg:grid-cols-2 items-center">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm text-blue-700 font-semibold">
            Serverless MVP • Google Drive • PKCE
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 leading-tight">
            Reclaim your Google Drive space in minutes with CloudCleanr
          </h1>
          <p className="text-lg text-slate-600">
            Connect securely via Google OAuth2 (PKCE), scan your storage, and identify the biggest space hogs and duplicates.
            All without deleting anything for real—perfect for early validation.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={handleConnect} className="btn-primary" disabled={loading}>
              {loading ? "Redirecting..." : "Connect Google Drive"}
            </button>
            <Link href="/dashboard" className="text-primary font-semibold">
              View dashboard in mock mode →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
            <div className="card p-4">
              <p className="font-semibold text-slate-900">PKCE + Refresh Tokens</p>
              <p>Secure OAuth; refresh token stored encrypted in DynamoDB via Lambda.</p>
            </div>
            <div className="card p-4">
              <p className="font-semibold text-slate-900">Mock-friendly</p>
              <p>Set <code>MOCK=true</code> to simulate Drive responses and DynamoDB locally.</p>
            </div>
          </div>
        </div>
        <div className="card p-6 lg:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-lg">Scan overview</p>
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">Safe preview</span>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p>Total storage</p>
              <p className="font-semibold">15 GB</p>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-primary h-2" style={{ width: "46%" }} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-800">
                <p className="font-semibold">Largest files</p>
                <p>Sort by size descending</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 text-white">
                <p className="font-semibold">Duplicates</p>
                <p>Grouped by name + size</p>
              </div>
            </div>
          </div>
          <div className="text-sm text-slate-600 space-y-2">
            <p>API Gateway + Lambda endpoints:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>/storeToken &amp; /getToken for encrypted refresh tokens</li>
              <li>/scan for Drive metadata</li>
              <li>/duplicates for quick grouping</li>
              <li>/delete for simulated removal</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
