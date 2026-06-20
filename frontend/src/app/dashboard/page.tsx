"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { Navbar } from "../../components/Navbar";
import { apiFetch } from "../../utils/api";

interface UserURL {
  id: string;
  shortUrl: string;
  originalUrl: string;
  shortCode: string;
  expiresAt: string | null;
  createdAt: string;
}

interface AggregatedStats {
  totalClicks: number;
  clicksByDate: Array<{ date: string; clicks: number }>;
  clicksByDevice: Array<{ device: string; clicks: number }>;
  clicksByCountry: Array<{ country: string; clicks: number }>;
  topUrls: Array<{ shortCode: string; originalUrl: string; clicks: number }>;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [urls, setUrls] = useState<UserURL[]>([]);
  const [stats, setStats] = useState<AggregatedStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal Creation Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formUrl, setFormUrl] = useState("");
  const [formAlias, setFormAlias] = useState("");
  const [formExpiry, setFormExpiry] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // QR Code Modal State
  const [qrUrl, setQrUrl] = useState<string | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Redirect if unauthorized
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch user shortened URLs
      const urlsRes = await apiFetch("/api/v1/urls");
      if (!urlsRes.ok) throw new Error("Failed to fetch URLs");
      const urlsData = await urlsRes.json();
      setUrls(urlsData);

      // Fetch user aggregated click stats
      const statsRes = await apiFetch("/api/v1/urls/analytics");
      if (!statsRes.ok) throw new Error("Failed to fetch stats");
      const statsData = await statsRes.json();
      setStats(statsData);
    } catch (err: any) {
      setError(err.message || "An error occurred fetching dashboard metrics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, fetchData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormLoading(true);

    try {
      const payload: any = { url: formUrl };
      if (formAlias) payload.customAlias = formAlias;
      if (formExpiry) payload.expiresAt = new Date(formExpiry).toISOString();

      const res = await apiFetch("/api/v1/urls", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create short URL");
      }

      setIsModalOpen(false);
      setFormUrl("");
      setFormAlias("");
      setFormExpiry("");
      fetchData();
    } catch (err: any) {
      setFormError(err.message || "Shortening failed");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this short URL? This action cannot be undone.")) return;
    try {
      const res = await apiFetch(`/api/v1/urls/${id}`, {
        method: "DELETE"
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete URL");
      }
      fetchData();
    } catch (err: any) {
      alert(err.message || "Deletion failed");
    }
  };

  const copyToClipboard = (id: string, shortUrl: string) => {
    navigator.clipboard.writeText(shortUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (authLoading || loading) {
    return (
      <>
        <Navbar />
        <div className="flex-1 flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
          <div className="text-zinc-500 dark:text-zinc-400 text-sm">Loading dashboard telemetry...</div>
        </div>
      </>
    );
  }

  const maxClickDay = stats?.clicksByDate.reduce((max, d) => (d.clicks > max ? d.clicks : max), 0) || 1;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-zinc-50 dark:bg-zinc-950 px-4 py-8 sm:px-6 lg:px-8 text-zinc-900 dark:text-zinc-50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
                Manage your shortened links and monitor performance.
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center px-4 py-2.5 border border-transparent text-sm font-semibold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-sm"
            >
              Shorten a Link
            </button>
          </div>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
              <span className="text-zinc-400 dark:text-zinc-500 text-xs font-semibold uppercase tracking-wider">
                Total Shortened URLs
              </span>
              <div className="text-3xl font-extrabold mt-2">{urls.length}</div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
              <span className="text-zinc-400 dark:text-zinc-500 text-xs font-semibold uppercase tracking-wider">
                Accumulated Clicks
              </span>
              <div className="text-3xl font-extrabold mt-2">{stats?.totalClicks || 0}</div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
              <span className="text-zinc-400 dark:text-zinc-500 text-xs font-semibold uppercase tracking-wider">
                Top Performing Alias
              </span>
              <div className="text-lg font-bold mt-2 truncate text-indigo-500">
                {stats?.topUrls?.[0] ? `/${stats.topUrls[0].shortCode}` : "None"}
              </div>
            </div>
          </div>

          {/* Core Analytics Visualizations */}
          {stats && stats.totalClicks > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Daily Clicks Chart */}
              <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <h3 className="text-sm font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                  Clicks Over Time
                </h3>
                <div className="mt-6 h-48 flex items-end justify-between gap-1 border-b border-zinc-200 dark:border-zinc-700 pb-2">
                  {stats.clicksByDate.slice(-10).map((d, index) => {
                    const heightPercent = Math.max(10, (d.clicks / maxClickDay) * 100);
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center group h-full justify-end">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-full bg-indigo-500 hover:bg-indigo-600 rounded-t-sm transition-all duration-200 relative"
                        >
                          <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-900 text-white text-[10px] py-1 px-1.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap z-10 pointer-events-none">
                            {d.clicks} clicks
                          </span>
                        </div>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-2 rotate-45 md:rotate-0 break-all select-none">
                          {d.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Demographics breakdowns */}
              <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                    Devices
                  </h3>
                  <div className="mt-4 space-y-3">
                    {stats.clicksByDevice.map((device, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{device.device}</span>
                          <span>{((device.clicks / stats.totalClicks) * 100).toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${(device.clicks / stats.totalClicks) * 100}%` }}
                            className="bg-indigo-500 h-full rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                    Geographies
                  </h3>
                  <div className="mt-4 space-y-3">
                    {stats.clicksByCountry.slice(0, 4).map((c, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{c.country}</span>
                          <span>{((c.clicks / stats.totalClicks) * 100).toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${(c.clicks / stats.totalClicks) * 100}%` }}
                            className="bg-emerald-500 h-full rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* URLs Table */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-bold">Your Shortened Links</h2>
            </div>
            {urls.length === 0 ? (
              <div className="p-8 text-center text-zinc-500 dark:text-zinc-400 text-sm">
                No URLs created yet. Click "Shorten a Link" above to get started.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 font-semibold border-b border-zinc-200 dark:border-zinc-800">
                      <th className="p-4">Short Link</th>
                      <th className="p-4">Original URL</th>
                      <th className="p-4">Created</th>
                      <th className="p-4">Expiration</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {urls.map((url) => (
                      <tr key={url.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                        <td className="p-4 font-bold text-indigo-500">
                          <a href={url.shortUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            /{url.shortCode}
                          </a>
                        </td>
                        <td className="p-4 max-w-xs truncate text-zinc-600 dark:text-zinc-300">
                          {url.originalUrl}
                        </td>
                        <td className="p-4 text-xs text-zinc-400">
                          {new Date(url.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4 text-xs">
                          {url.expiresAt ? (
                            new Date(url.expiresAt) < new Date() ? (
                              <span className="text-red-500 font-medium">Expired</span>
                            ) : (
                              new Date(url.expiresAt).toLocaleDateString()
                            )
                          ) : (
                            <span className="text-zinc-400">-</span>
                          )}
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => copyToClipboard(url.id, url.shortUrl)}
                            className="inline-flex items-center px-2.5 py-1.5 border border-zinc-300 dark:border-zinc-600 text-xs font-semibold rounded bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition"
                          >
                            {copiedId === url.id ? "Copied" : "Copy"}
                          </button>
                          <button
                            onClick={() =>
                              setQrUrl(
                                `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                                  url.shortUrl
                                )}`
                              )
                            }
                            className="inline-flex items-center px-2.5 py-1.5 border border-zinc-300 dark:border-zinc-600 text-xs font-semibold rounded bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition"
                          >
                            QR
                          </button>
                          <button
                            onClick={() => handleDelete(url.id)}
                            className="inline-flex items-center px-2.5 py-1.5 border border-red-200 dark:border-red-900/50 text-xs font-semibold rounded text-red-600 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/40 transition"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* URL Creation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            className="bg-white dark:bg-zinc-900 w-full max-w-md p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="flex justify-between items-center">
              <h2 id="modal-title" className="text-xl font-bold">
                Shorten a Link
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 font-semibold"
                aria-label="Close modal"
              >
                Close
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs rounded-lg">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 dark:text-zinc-500 tracking-wider">
                  Original URL
                </label>
                <input
                  type="url"
                  required
                  value={formUrl}
                  onChange={(e) => setFormUrl(e.target.value)}
                  placeholder="https://example.com/very-long-path"
                  className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm mt-1"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 dark:text-zinc-500 tracking-wider">
                  Custom Alias (Optional)
                </label>
                <input
                  type="text"
                  value={formAlias}
                  onChange={(e) => setFormAlias(e.target.value)}
                  placeholder="e.g. promo-code"
                  className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm mt-1"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 dark:text-zinc-500 tracking-wider">
                  Expiration Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={formExpiry}
                  onChange={(e) => setFormExpiry(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm mt-1"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {formLoading ? "Shortening..." : "Generate Short Link"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Popup Modal */}
      {qrUrl && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col items-center gap-4 max-w-sm w-full text-center">
            <h3 className="text-lg font-bold">QR Code</h3>
            <img src={qrUrl} alt="Short Link QR Code" className="w-48 h-48 border border-zinc-200 dark:border-zinc-800 p-2 rounded-lg bg-white" />
            <button
              onClick={() => setQrUrl(null)}
              className="mt-2 w-full inline-flex justify-center px-4 py-2 border border-transparent text-sm font-semibold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
