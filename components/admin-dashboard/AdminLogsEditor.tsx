"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ClipboardList,
  Search,
  RefreshCw,
  Download,
  ChevronDown,
  ChevronUp,
  MapPin,
  User,
  Clock,
  ShieldAlert,
  Activity,
  Users,
  Calendar,
} from "lucide-react";

interface AuditLogEntry {
  id: number;
  timestamp: string;
  userId: string | null;
  userEmail: string;
  userName: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string | null;
  location: string;
  ipAddress: string;
  geoLocation: string;
  userAgent: string;
  summary: string;
  details: Record<string, any> | null;
}

interface LogStats {
  total: number;
  todayCount: number;
  uniqueUsers: number;
  failedLogins: number;
}

interface AdminLogsEditorProps {
  isSuperAdmin?: boolean;
}

const ACTION_OPTIONS = [
  "ALL",
  "CREATE",
  "UPDATE",
  "DELETE",
  "UPLOAD",
  "LOGIN",
  "LOGIN_FAILED",
  "LOGOUT",
  "PASSWORD_CHANGE",
  "PROFILE_UPDATE",
  "SEED",
  "PURGE",
];

const ENTITY_OPTIONS = [
  { value: "ALL", label: "All Sections" },
  { value: "heroBusinesses", label: "Hero Panels" },
  { value: "divisionSliders", label: "Entity Sliders" },
  { value: "companyProfiles", label: "PDF Profiles" },
  { value: "partners", label: "Partners" },
  { value: "articles", label: "Articles" },
  { value: "gallery", label: "Photo Gallery" },
  { value: "generalInfo", label: "General Info" },
  { value: "adminUsers", label: "Admin Users" },
  { value: "media", label: "Media Uploads" },
  { value: "auth", label: "Authentication" },
  { value: "system", label: "System / DB" },
];

const ACTION_STYLES: Record<string, string> = {
  CREATE: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  UPDATE: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  DELETE: "bg-red-500/15 text-red-300 border-red-500/30",
  UPLOAD: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  LOGIN: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  LOGIN_FAILED: "bg-red-500/20 text-red-200 border-red-500/40",
  LOGOUT: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  PASSWORD_CHANGE: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  PROFILE_UPDATE: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  SEED: "bg-brand-gold/15 text-brand-gold border-brand-gold/30",
  PURGE: "bg-orange-500/15 text-orange-300 border-orange-500/30",
};

function formatTimestamp(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: iso, time: "" };
  return {
    date: d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }),
    time: d.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };
}

export default function AdminLogsEditor({ isSuperAdmin = true }: AdminLogsEditorProps) {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<LogStats>({
    total: 0,
    todayCount: 0,
    uniqueUsers: 0,
    failedLogins: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [page, setPage] = useState(0);
  const pageSize = 25;

  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        action: actionFilter,
        entityType: entityFilter,
        limit: String(pageSize),
        offset: String(page * pageSize),
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/admin/logs?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load audit logs.");
      }
      setLogs(json.logs || []);
      setTotal(json.total || 0);
      if (json.stats) setStats(json.stats);
    } catch (err: any) {
      setError(err?.message || "Could not load activity logs.");
    } finally {
      setLoading(false);
    }
  }, [actionFilter, entityFilter, search, page]);

  useEffect(() => {
    if (!isSuperAdmin) return;
    fetchLogs();
  }, [fetchLogs, isSuperAdmin]);

  const handleExportCsv = () => {
    const header = [
      "ID",
      "Timestamp",
      "User Name",
      "User Email",
      "Role",
      "Action",
      "Section",
      "Entity ID",
      "Location",
      "IP Address",
      "Geo Location",
      "Summary",
    ];
    const escape = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = logs.map((l) =>
      [
        l.id,
        l.timestamp,
        l.userName,
        l.userEmail,
        l.userRole,
        l.action,
        l.entityType,
        l.entityId || "",
        l.location,
        l.ipAddress,
        l.geoLocation,
        l.summary,
      ]
        .map(escape)
        .join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `topon-admin-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isSuperAdmin) {
    return (
      <div className="bg-[#071930] p-8 rounded-3xl border border-white/10 text-center space-y-3">
        <ClipboardList className="w-10 h-10 text-brand-gold mx-auto opacity-60" />
        <h3 className="text-base font-bold text-white">Super Admin Access Required</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Only Super Admins can view the system activity and audit log.
        </p>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#071930] p-4 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-slate-400 text-[11px] uppercase tracking-wider">
            <span>Total Events</span>
            <Activity className="w-4 h-4 text-brand-gold" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">{stats.total}</div>
        </div>
        <div className="bg-[#071930] p-4 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-slate-400 text-[11px] uppercase tracking-wider">
            <span>Today (UTC)</span>
            <Calendar className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">{stats.todayCount}</div>
        </div>
        <div className="bg-[#071930] p-4 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-slate-400 text-[11px] uppercase tracking-wider">
            <span>Unique Users</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">{stats.uniqueUsers}</div>
        </div>
        <div className="bg-[#071930] p-4 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-slate-400 text-[11px] uppercase tracking-wider">
            <span>Failed Logins</span>
            <ShieldAlert className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">{stats.failedLogins}</div>
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="bg-[#071930] p-5 sm:p-6 rounded-3xl border border-white/10 shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <ClipboardList className="w-5 h-5 text-brand-gold" />
              <span>Admin Activity &amp; Audit Log</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Every login, upload, content edit, user change, seed, and purge recorded in SQLite with user, timestamp, location, IP, and action details.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={fetchLogs}
              disabled={loading}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-brand-gold ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={handleExportCsv}
              disabled={logs.length === 0}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-brand-gold/15 hover:bg-brand-gold/25 border border-brand-gold/30 text-xs font-semibold text-brand-gold transition-colors disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setPage(0);
                setSearch(e.target.value);
              }}
              placeholder="Search user, summary, location, IP..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#040C18] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-gold"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => {
              setPage(0);
              setActionFilter(e.target.value);
            }}
            className="px-3 py-2.5 rounded-xl bg-[#040C18] border border-white/10 text-xs text-white focus:outline-none focus:border-brand-gold"
          >
            {ACTION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "ALL" ? "All Actions" : opt}
              </option>
            ))}
          </select>

          <select
            value={entityFilter}
            onChange={(e) => {
              setPage(0);
              setEntityFilter(e.target.value);
            }}
            className="px-3 py-2.5 rounded-xl bg-[#040C18] border border-white/10 text-xs text-white focus:outline-none focus:border-brand-gold"
          >
            {ENTITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Log Entries */}
        <div className="overflow-x-auto">
          {loading && logs.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Loading activity logs...
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No activity log entries match your filters.
            </div>
          ) : (
            <div className="space-y-2 min-w-[720px]">
              {logs.map((entry) => {
                const { date, time } = formatTimestamp(entry.timestamp);
                const isExpanded = expandedId === entry.id;
                const badgeClass =
                  ACTION_STYLES[entry.action] || "bg-white/10 text-slate-200 border-white/20";

                return (
                  <div
                    key={entry.id}
                    className="rounded-2xl bg-[#040C18] border border-white/10 hover:border-brand-gold/30 transition-colors overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                      className="w-full px-4 py-3 flex items-start justify-between gap-4 text-left"
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border shrink-0 mt-0.5 ${badgeClass}`}
                        >
                          {entry.action}
                        </span>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-xs sm:text-sm font-medium text-white">
                            {entry.summary}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <User className="w-3 h-3 text-brand-gold" />
                              <strong className="text-slate-200">
                                {entry.userName || entry.userEmail}
                              </strong>
                              {entry.userName && (
                                <span className="text-slate-500">({entry.userEmail})</span>
                              )}
                              {entry.userRole && (
                                <span className="px-1.5 py-0.2 rounded bg-white/5 text-[10px] text-brand-gold">
                                  {entry.userRole}
                                </span>
                              )}
                            </span>

                            <span className="inline-flex items-center gap-1 font-mono">
                              <MapPin className="w-3 h-3 text-sky-400" />
                              <span>{entry.location || "/admin"}</span>
                              {(entry.geoLocation || entry.ipAddress) && (
                                <span className="text-slate-500">
                                  · {entry.geoLocation}
                                  {entry.ipAddress && entry.geoLocation !== `IP: ${entry.ipAddress}`
                                    ? ` (${entry.ipAddress})`
                                    : ""}
                                </span>
                              )}
                            </span>

                            <span className="inline-flex items-center gap-1 font-mono">
                              <Clock className="w-3 h-3 text-slate-500" />
                              <span>
                                {date} {time}
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 text-[10px] font-mono text-slate-500">
                        <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">
                          {entry.entityType}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-2 border-t border-white/5 bg-black/20 space-y-3 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                          <div>
                            <span className="text-slate-500 block">Timestamp (ISO UTC)</span>
                            <span className="font-mono text-slate-200">{entry.timestamp}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">IP Address / Network</span>
                            <span className="font-mono text-slate-200">
                              {entry.ipAddress || "—"} ({entry.geoLocation || "Unknown"})
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Log ID / Entity ID</span>
                            <span className="font-mono text-slate-200">
                              #{entry.id} {entry.entityId ? `/ ${entry.entityId}` : ""}
                            </span>
                          </div>
                        </div>

                        {entry.userAgent && (
                          <div className="text-[11px]">
                            <span className="text-slate-500 block">User Agent</span>
                            <span className="font-mono text-slate-300 break-all">
                              {entry.userAgent}
                            </span>
                          </div>
                        )}

                        {entry.details && (
                          <div className="text-[11px]">
                            <span className="text-slate-500 block mb-1">Change Details</span>
                            <pre className="p-3 rounded-xl bg-[#020813] border border-white/10 text-emerald-300 font-mono overflow-x-auto max-h-60">
                              {JSON.stringify(entry.details, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-slate-400">
          <span>
            Showing {total === 0 ? 0 : page * pageSize + 1}–
            {Math.min((page + 1) * pageSize, total)} of {total} events
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0 || loading}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="font-mono text-[11px]">
              Page {page + 1} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page + 1 >= totalPages || loading}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
