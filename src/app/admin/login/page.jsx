"use client";

import Link from "@/lib/router";
import { useRouter } from "@/lib/router";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { Button, Input, Label } from "@/components/admin/ui.jsx";

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, loading, login } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/admin/dashboard");
    }
  }, [loading, user, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace("/admin/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-[#F5F7F5] px-4 font-sans text-neutral-900">
      <div className="w-full max-w-sm bg-white border border-[#DCD8CE] border-t-4 border-t-[#167A37] p-8 shadow-sm">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex flex-col items-center gap-2 group">
            <img src="/images/padma-news-logo.png" alt="PADMA NEWS" className="h-12 w-auto object-contain" />
          </Link>
          <p className="mt-2 text-xs text-neutral-500">Correspondent &amp; Editorial Desk</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@padmanews24.com"
              required
              autoComplete="email"
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>
          {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200">{error}</p>}
          <Button type="submit" className="w-full bg-[#167A37] hover:bg-[#0F5C28]" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign In"}
          </Button>
          <p className="text-sm text-center text-neutral-500 pt-2">
            New to the newsroom?{" "}
            <Link href="/admin/signup" className="text-[#167A37] font-semibold underline">
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
