"use client";

import { useEffect, useMemo, useState } from "react";
import { FileTable } from "@/app/components/FileTable";
import { StorageStat } from "@/app/components/StorageStat";
import { exchangeAuthorizationCode, readToken, requestDelete, requestDuplicates, requestScan, saveToken } from "@/app/lib/api";
import { env } from "@/app/lib/env";
import { mockFiles } from "@/app/lib/mockData";
import { DeleteRequest, DriveFile, DriveScanResult, DuplicateGroup } from "@/app/lib/types";
import { useSearchParams } from "next/navigation";

const userId = "demo-user";

export default function DashboardPage() {
  const params = useSearchParams();
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [scan, setScan] = useState<DriveScanResult | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateGroup[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);

  // Handle OAuth callback
  useEffect(() => {
    const code = params.get("code");
    if (!code) return;
    const exchange = async () => {
      try {
        const token = await exchangeAuthorizationCode(code);
        if (token.refresh_token) {
          await saveToken({ userId, refreshToken: token.refresh_token });
        }
        setAccessToken(token.access_token);
        setStatus("Connected to Google Drive");
      } catch (err: any) {
        setStatus(`Failed to exchange code: ${err?.message}`);
      }
    };
    exchange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  // If MOCK mode, preload mock token
  useEffect(() => {
    if (env.mock) {
      setAccessToken("mock-access");
    }
  }, []);

  const loadScan = async (token: string) => {
    setLoading(true);
    try {
      const data = await requestScan(token);
      setScan(data);
      const dups = await requestDuplicates(token);
      setDuplicates(dups);
      setStatus("Scan complete");
    } catch (err: any) {
      setStatus(`Scan failed: ${err?.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      loadScan(accessToken);
    }
  }, [accessToken]);

  const handleDelete = async () => {
    const payload: DeleteRequest = { fileIds: Array.from(selected) };
    await requestDelete(accessToken || "mock", payload);
    setStatus(`Simulated delete for ${payload.fileIds.length} files`);
  };

  const toggleSelection = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const duplicateFlattened: DriveFile[] = useMemo(
    () =>
      duplicates.flatMap((dup) =>
        dup.files.map((f) => ({ ...f, id: `${dup.key}-${f.id}` }))
      ),
    [duplicates]
  );

  return (
    <main className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Connected user</p>
          <p className="font-semibold">{userId}</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-primary" disabled={!accessToken || loading} onClick={() => loadScan(accessToken || "mock")}>
            {loading ? "Scanning..." : "Scan Storage"}
          </button>
          <button
            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700"
            onClick={async () => {
              const existing = await readToken(userId);
              setStatus(existing.encryptedToken || existing.refreshToken ? "Token retrieved" : "No token stored");
            }}
          >
            Check stored token
          </button>
        </div>
      </div>

      {status && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 p-3 rounded-lg">{status}</div>}

      <section className="grid gap-4 sm:grid-cols-3">
        <StorageStat
          label="Storage used"
          value={scan ? `${(scan.usedStorage / (1024 * 1024 * 1024)).toFixed(1)} GB` : "-"}
          helper="From Google Drive API"
        />
        <StorageStat
          label="Total capacity"
          value={scan ? `${(scan.totalStorage / (1024 * 1024 * 1024)).toFixed(1)} GB` : "-"}
          helper="Quota limit"
        />
        <StorageStat
          label="Largest files tracked"
          value={scan ? `${scan.largestFiles.length}` : "0"}
          helper="Sorted by size desc"
        />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Top 20 largest files</h2>
          <span className="text-sm text-slate-500">Sorted by size (desc)</span>
        </div>
        <FileTable files={scan?.largestFiles || mockFiles} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Duplicates</h2>
            <p className="text-sm text-slate-500">Matching on name + size</p>
          </div>
          <button
            className="btn-primary"
            disabled={!selected.size}
            onClick={handleDelete}
          >
            Delete Selected Files
          </button>
        </div>
        <FileTable files={duplicateFlattened} selectable selected={selected} onToggle={toggleSelection} />
      </section>
    </main>
  );
}
