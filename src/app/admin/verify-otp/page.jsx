"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { authApi, ApiError } from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.js";
import { Button, Input, Label } from "@/components/admin/ui.jsx";

function VerifyOtpContent() {
  const router = useRouter();
  const { setSession } = useAdminAuth();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authApi.verifyOtp(email.trim(), otp.trim());
      setSession(res.user, res.access, res.refresh);
      router.replace("/admin/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[#F5F7F5] p-4 font-sans text-neutral-900">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white border border-[#DCD8CE] border-t-4 border-t-[#167A37] p-8 shadow-sm space-y-5"
      >
        <div>
          <h1 className="font-display-bn text-2xl font-bold text-[#167A37]">Verify OTP Code</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Enter the 6-digit verification code sent to your email address.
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="otp">OTP Code</Label>
          <Input
            id="otp"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            className="text-center text-2xl tracking-[0.5em] font-mono"
            placeholder="000000"
          />
        </div>
        <Button type="submit" className="w-full bg-[#167A37] hover:bg-[#0F5C28]" disabled={loading}>
          {loading ? "Verifying…" : "Verify & Continue"}
        </Button>
        <p className="text-sm text-center text-neutral-500 pt-2">
          Didn&apos;t receive a code?{" "}
          <Link href="/admin/signup" className="text-[#167A37] font-semibold underline">
            Register again
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center bg-[#FAF9F5] text-sm">Loading…</div>}>
      <VerifyOtpContent />
    </Suspense>
  );
}
