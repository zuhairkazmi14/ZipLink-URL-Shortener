"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "../components/Navbar";
import { apiFetch } from "../utils/api";

export default function LandingPage() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setShortUrl(null);
    setCopied(false);

    if (!originalUrl) {
      setError("Please paste a valid URL");
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch("/api/v1/urls", {
        method: "POST",
        body: JSON.stringify({ url: originalUrl }),
        skipAuth: true
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to shorten link");
      }

      setShortUrl(data.shortUrl);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!shortUrl) return;
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-200">
        {/* Hero Section */}
        <section className="max-w-5xl mx-auto px-4 pt-20 pb-16 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-none">
            Shorten your links, <br />
            <span className="text-indigo-500">measure your impact.</span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl text-zinc-600 dark:text-zinc-400">
            Create fast, secure, and shareable short codes. Track user clicks, locations, and device types in real time.
          </p>

          {/* Interactive Shortening Form */}
          <div className="mt-10 max-w-3xl mx-auto">
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
              <form onSubmit={handleShorten} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <input
                    type="url"
                    required
                    value={originalUrl}
                    onChange={(e) => setOriginalUrl(e.target.value)}
                    placeholder="Paste a long link (https://example.com/very-long-path)"
                    className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm"
                    aria-label="Long URL input"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="sm:w-36 px-6 py-3 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {loading ? "Shortening..." : "Shorten URL"}
                </button>
              </form>

              {error && (
                <div
                  className="mt-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-sm text-left rounded-lg"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {shortUrl && (
                <div className="mt-6 p-4 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-left">
                  <span className="block text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                    Your shortened link
                  </span>
                  <div className="mt-2 flex items-center justify-between gap-4">
                    <a
                      href={shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-lg font-bold text-indigo-500 hover:underline break-all"
                    >
                      {shortUrl}
                    </a>
                    <button
                      onClick={copyToClipboard}
                      className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 border border-zinc-300 dark:border-zinc-600 text-sm font-medium rounded-lg text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition"
                      aria-label="Copy short link to clipboard"
                    >
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 border-t border-zinc-200 dark:border-zinc-900">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <div className="w-12 h-12 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-500 mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Redis-Cached Speed</h2>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400 text-sm">
                Redirect hot paths resolve in less than 20ms using Redis in-memory cache layers.
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <div className="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-500 mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Detailed Analytics</h2>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400 text-sm">
                Understand clicks by tracking browser clients, platforms, and locations.
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <div className="w-12 h-12 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-500 mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Security Built-in</h2>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400 text-sm">
                Protected by JWT session authentication, sliding windows, and rate limit protections.
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
