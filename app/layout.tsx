import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "CloudCleanr | Clean up cloud storage",
  description: "Scan, deduplicate, and reclaim space in Google Drive with CloudCleanr."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="max-w-6xl mx-auto px-6 py-8 space-y-10">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary text-white font-bold grid place-items-center shadow-card">
                CC
              </div>
              <div>
                <p className="font-semibold text-lg">CloudCleanr</p>
                <p className="text-sm text-slate-500">Declutter Google Drive in minutes</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <span className="hidden sm:block">MVP | Serverless + Google Drive</span>
            </div>
          </header>
          {children}
          <footer className="text-center text-sm text-slate-500 pt-6 border-t border-slate-200">
            Built for rapid validation. Mock mode available via <code>MOCK=true</code>.
          </footer>
        </div>
      </body>
    </html>
  );
}
