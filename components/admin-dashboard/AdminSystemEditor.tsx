"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Server,
  Database,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Upload,
} from "lucide-react";

interface AdminSystemEditorProps {
  isSuperAdmin?: boolean;
}

interface DbStatusResponse {
  success: boolean;
  engine: string;
  dbPath: string;
  exists: boolean;
  sizeBytes: number;
  checkedAt: string;
  stats: {
    heroBusinesses: number;
    divisionSlides: number;
    companyProfiles: number;
    partners: number;
    articles: number;
    galleryItems: number;
    generalInfo: number;
    adminUsers: number;
    mediaFiles: number;
    auditLogs: number;
    activeSessions: number;
  };
}

function formatBytes(bytes: number): string {
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

export default function AdminSystemEditor({ isSuperAdmin = true }: AdminSystemEditorProps) {
  const [status, setStatus] = useState<DbStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [isPurging, setIsPurging] = useState(false);
  const [purgeResult, setPurgeResult] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  const loadStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const res = await fetch("/api/admin/status", { cache: "no-store" });
      const data = await res.json();
      if (data.success) setStatus(data);
    } catch (e) {
      console.error("Failed to fetch SQLite status:", e);
    } finally {
      setLoadingStatus(false);
    }
  }, []);

  useEffect(() => {
    if (isSuperAdmin) loadStatus();
  }, [isSuperAdmin, loadStatus]);

  const handlePurgeSoftDeleted = async () => {
    if (!isSuperAdmin) {
      alert("Only Super Admins have permission to purge database records.");
      return;
    }
    if (!confirm("Purge soft-deleted records older than 30 days from SQLite?")) return;
    setIsPurging(true);
    setPurgeResult(null);
    try {
      const res = await fetch("/api/admin/purge-deleted", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-location": window.location.pathname + window.location.search,
        },
        body: JSON.stringify({ retentionDays: 30 }),
      });
      const data = await res.json();
      if (data.success) {
        setPurgeResult(`Successfully purged ${data.totalPurged} deleted record(s).`);
        loadStatus();
      } else {
        setPurgeResult(`Purge warning: ${data.error || "Could not complete purge"}`);
      }
    } catch (err: any) {
      setPurgeResult(`Purge failed: ${err?.message}`);
    } finally {
      setIsPurging(false);
    }
  };

  const handleSeedDatabase = async () => {
    if (!isSuperAdmin) {
      alert("Only Super Admins have permission to run database seeding.");
      return;
    }
    if (
      !confirm(
        "Re-seed content tables in SQLite from scripts/seed-data.json? Existing admin passwords will be preserved."
      )
    ) {
      return;
    }

    setIsSeeding(true);
    setSeedResult({ type: null, message: "" });
    try {
      const res = await fetch("/api/admin/seed", {
        method: "POST",
        headers: {
          "x-admin-location": window.location.pathname + window.location.search,
        },
      });
      const data = await res.json();
      if (data.success) {
        setSeedResult({ type: "success", message: data.message });
        loadStatus();
      } else {
        setSeedResult({ type: "error", message: data.message || data.error || "Seeding failed." });
      }
    } catch (err: any) {
      setSeedResult({
        type: "error",
        message: err?.message || "An unexpected error occurred while seeding.",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="bg-[#071930] p-8 rounded-3xl border border-white/10 text-center space-y-3">
        <Database className="w-10 h-10 text-brand-gold mx-auto opacity-60" />
        <h3 className="text-base font-bold text-white">Super Admin Access Required</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Only Super Admins can access SQLite status, diagnostics, and database seeding.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-[#071930] p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl space-y-6">
        <div className="border-b border-white/10 pb-4 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Server className="w-5 h-5 text-brand-gold" />
              <span>SQLite Database Diagnostics</span>
            </h3>
            <p className="text-xs text-slate-400">
              Live database health, table counts, and maintenance utilities.
            </p>
          </div>
          <button
            onClick={loadStatus}
            disabled={loadingStatus}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-brand-gold ${loadingStatus ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#040C18] border border-white/10 space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-mono">
              Database Engine
            </span>
            <div className="font-mono text-sm text-white font-bold">
              {status?.engine || "SQLite (better-sqlite3, WAL mode)"}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#040C18] border border-white/10 space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-mono">
              Database Size
            </span>
            <div className="font-mono text-sm text-white font-bold">
              {status ? formatBytes(status.sizeBytes) : "—"}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#040C18] border border-white/10 space-y-1 sm:col-span-2">
            <span className="text-[11px] text-slate-400 uppercase font-mono">
              Database File Path
            </span>
            <div className="font-mono text-xs text-brand-gold font-bold break-all">
              {status?.dbPath || "data/topon.db"}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>
            SQLite is active with Write-Ahead Logging (WAL), foreign keys enabled, scrypt-hashed admin credentials, HTTP-only sessions, and full audit logging.
          </span>
        </div>

        {/* Row Counts */}
        {status?.stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
            {[
              { label: "Hero Panels", val: status.stats.heroBusinesses },
              { label: "Entity Sliders", val: status.stats.divisionSlides },
              { label: "PDF Profiles", val: status.stats.companyProfiles },
              { label: "Partners", val: status.stats.partners },
              { label: "Articles", val: status.stats.articles },
              { label: "Gallery Albums", val: status.stats.galleryItems },
              { label: "Admin Users", val: status.stats.adminUsers },
              { label: "Audit Logs", val: status.stats.auditLogs },
            ].map((item) => (
              <div
                key={item.label}
                className="p-3 rounded-xl bg-[#040C18] border border-white/10"
              >
                <span className="text-slate-400 block">{item.label}</span>
                <strong className="text-white text-base font-mono">{item.val}</strong>
              </div>
            ))}
          </div>
        )}

        {/* Soft Delete Purge */}
        <div className="p-5 rounded-2xl bg-[#040C18] border border-white/10 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                <RefreshCw className={`w-4 h-4 text-brand-gold ${isPurging ? "animate-spin" : ""}`} />
                <span>Database Maintenance &amp; Soft-Delete Purge</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Permanently purge soft-deleted records older than 30 days and expired sessions.
              </p>
            </div>

            <button
              onClick={handlePurgeSoftDeleted}
              disabled={isPurging}
              className="px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-xs font-bold transition-all disabled:opacity-50 self-start sm:self-auto"
            >
              {isPurging ? "Purging..." : "Run 30-Day Purge"}
            </button>
          </div>

          {purgeResult && (
            <div className="text-xs font-mono p-2.5 rounded-xl bg-white/5 border border-white/10 text-brand-gold">
              {purgeResult}
            </div>
          )}
        </div>

        {/* Database Seeder */}
        <div className="p-5 rounded-2xl bg-[#040C18] border border-brand-gold/30 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                <Database className="w-4 h-4 text-brand-gold" />
                <span>Database Seeder: Restore Migrated Snapshot</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Re-populate SQLite content tables from the migrated Firebase snapshot (`scripts/seed-data.json`). Existing admin password hashes are preserved.
              </p>
            </div>

            <button
              onClick={handleSeedDatabase}
              disabled={isSeeding}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-gold to-brand-goldDark text-stone-950 font-bold text-xs shadow-gold hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 shrink-0 flex items-center space-x-2 self-start sm:self-auto"
            >
              {isSeeding ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-stone-950" />
                  <span>Seeding SQLite...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5 text-stone-950" />
                  <span>Seed SQLite Database</span>
                </>
              )}
            </button>
          </div>

          {seedResult.type && (
            <div
              className={`text-xs p-3.5 rounded-xl border flex items-center space-x-2.5 ${
                seedResult.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-red-500/10 border-red-500/30 text-red-300"
              }`}
            >
              {seedResult.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              )}
              <span>{seedResult.message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
