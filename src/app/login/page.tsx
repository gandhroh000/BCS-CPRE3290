"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HandHeart, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { DEMO_ACCOUNTS, type UserRole } from "@/lib/auth-shared";
import { useSession } from "@/components/SessionContext";

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useSession();

  const [selectedPreset, setSelectedPreset] = useState<string>("RESIDENT");
  const [email, setEmail] = useState(DEMO_ACCOUNTS.RESIDENT.email);
  const [name, setName] = useState(DEMO_ACCOUNTS.RESIDENT.name);
  const [password, setPassword] = useState("demo-password");
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handlePresetChange(roleKey: string) {
    setSelectedPreset(roleKey);
    if (roleKey === "RESIDENT" || roleKey === "VOLUNTEER" || roleKey === "ADMIN") {
      const preset = DEMO_ACCOUNTS[roleKey];
      setEmail(preset.email);
      setName(preset.name);
      setPassword("demo-password");
      setError("");
    }
  }

  async function handleLogin(role: UserRole, destination: string) {
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await setSession({
        role,
        email: email.trim(),
        name: name.trim() || DEMO_ACCOUNTS[role].name,
      });
      router.push(destination);
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-neutral-100">
      <div className="w-full max-w-md mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary-500 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Community Home
        </Link>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary-500 text-white flex items-center justify-center shadow-sm">
            <HandHeart className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 leading-tight">
              Best Community Service
            </h1>
            <p className="text-sm text-neutral-700">Prototype Demo Sign-On</p>
          </div>
        </div>

        <div className="mb-5 p-3 rounded-xl bg-primary-100/50 border border-primary-100 text-sm text-primary-600">
          <strong>Demo Mode:</strong> Pick a preset role account or enter any email to preview Resident, Volunteer, and Admin features.
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 font-medium"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const role: UserRole =
              selectedPreset === "ADMIN" || selectedPreset === "VOLUNTEER"
                ? selectedPreset
                : "RESIDENT";
            void handleLogin(role, role === "ADMIN" ? "/donationsadmin" : "/");
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="demo-preset" className="block text-sm font-semibold text-neutral-900 mb-1">
              Quick Demo Account
            </label>
            <select
              id="demo-preset"
              value={selectedPreset}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-base text-neutral-900"
            >
              <option value="RESIDENT">Jane Doe — Resident (jane.doe@bcs.org)</option>
              <option value="VOLUNTEER">Alex Chen — Volunteer (alex.chen@bcs.org)</option>
              <option value="ADMIN">Sarah Jenkins — Admin (admin@bcs.org)</option>
            </select>
          </div>

          <div>
            <label htmlFor="login-name" className="block text-sm font-semibold text-neutral-900 mb-1">
              Full Name
            </label>
            <input
              id="login-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base text-neutral-900"
            />
          </div>

          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-neutral-900 mb-1">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-11 px-3.5 rounded-lg border border-primary-500 text-base text-neutral-900"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-neutral-900 mb-1">
              Password (Simulated)
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-primary-500 text-base text-neutral-900"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-neutral-900"
              >
                {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="inline-flex items-center gap-2 text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-primary-500"
              />
              Remember Me
            </label>
            <span className="text-primary-500 font-medium">Demo credentials pre-filled</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleLogin("RESIDENT", "/")}
              className="h-11 px-4 rounded-full bg-primary-500 hover:bg-primary-600 text-white font-semibold text-sm transition-colors disabled:opacity-60"
            >
              Login as Resident / User
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                void handleLogin(
                  selectedPreset === "VOLUNTEER" ? "VOLUNTEER" : "ADMIN",
                  selectedPreset === "VOLUNTEER" ? "/drive-shuttle" : "/donationsadmin"
                )
              }
              className="h-11 px-4 rounded-full bg-primary-600 hover:bg-[#102454] border-2 border-secondary-500 text-white font-semibold text-sm transition-colors disabled:opacity-60"
            >
              Login as Admin / Volunteer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
