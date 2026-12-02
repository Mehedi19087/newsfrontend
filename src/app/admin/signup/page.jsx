"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authApi, ApiError } from "@/lib/api-client.js";
import { Button, Input, Label } from "@/components/admin/ui.jsx";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30_000);
    try {
      await authApi.signup(email.trim(), password, controller.signal);
      router.push(`/admin/verify-otp?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      if (controller.signal.aborted) {
        setError("The server did not respond within 30 seconds. Please try again shortly.");
      } else {
        setError(
          err instanceof ApiError
            ? err.message
            : "Unable to connect to the server. Please check your internet connection."
        );
      }
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[#F5F7F5] p-4 font-sans text-neutral-900">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white border border-[#DCD8CE] border-t-4 border-t-[#167A37] p-8 shadow-sm space-y-5"
      >
        <div className="text-center mb-2">
          <Link href="/" className="inline-flex flex-col items-center gap-2 group">
            <img src="/images/padma-news-logo.png" alt="PADMA NEWS" className="h-11 w-auto object-contain" />
          </Link>
          <h1 className="font-display-bn text-xl font-bold mt-4 text-[#121212]">Create Editorial Account</h1>
          <p className="text-sm text-neutral-500 mt-1">
            A one-time verification code will be sent to your email address.
          </p>
        </div>
        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-2.5 rounded">
            {error}
          </div>
        )}
        <div>
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            required
            placeholder="reporter@padmanews24.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="password">Password (minimum 8 characters)</Label>
          <Input
            id="password"
            type="password"
            required
            minLength={8}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit" className="w-full bg-[#167A37] hover:bg-[#0F5C28]" disabled={loading}>
          {loading ? "Creating account…" : "Register"}
        </Button>
        <p className="text-sm text-center text-neutral-500 pt-2">
          Already registered?{" "}
          <Link href="/admin/login" className="text-[#167A37] font-semibold underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
