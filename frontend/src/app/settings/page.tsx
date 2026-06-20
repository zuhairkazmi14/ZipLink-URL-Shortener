"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { Navbar } from "../../components/Navbar";

export default function SettingsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Redirect if unauthorized
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    setMessage("Password successfully updated (simulated)");
    setPassword("");
    setConfirmPassword("");
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText("sk_ziplink_live_948a73bc4f1a238d");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading || !user) {
    return (
      <>
        <Navbar />
        <div className="flex-1 flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
          <div className="text-zinc-500 dark:text-zinc-400 text-sm">Loading settings...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-zinc-50 dark:bg-zinc-950 px-4 py-8 sm:px-6 lg:px-8 text-zinc-900 dark:text-zinc-50 transition-colors duration-200">
        <div className="max-w-3xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
              Configure your profile settings and API tokens.
            </p>
          </div>

          {/* Account Details Profile Card */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">Profile Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider">
                  Email Address
                </span>
                <span className="text-sm font-medium block mt-1">{user.email}</span>
              </div>
              <div>
                <span className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider">
                  Account Status
                </span>
                <span className="inline-flex items-center px-2 py-0.5 mt-1 rounded text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                  Active
                </span>
              </div>
            </div>
          </div>

          {/* API Developer Key Card */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">API Developer Key</h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs">
              Integrate short link generation directly into your third-party applications.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                readOnly
                value="sk_ziplink_live_948a73bc4f1a238d"
                className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-mono text-sm focus:outline-none"
              />
              <button
                onClick={copyApiKey}
                className="w-full sm:w-28 py-2 px-4 border border-zinc-300 dark:border-zinc-600 rounded-lg text-sm font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          {/* Security Password Modification Card */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">Update Password</h2>

            {message && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 text-xs rounded-lg">
                {message}
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm mt-1"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm mt-1"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}
