"use client";

import Link from "@/lib/router";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { authApi, ApiError } from "@/lib/api-client.js";
import { Button, Input, Label, Select } from "@/components/admin/ui.jsx";

export default function SignupPage() {
  const [accountType, setAccountType] = useState("STAFF");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState("REPORTER");
  const [area, setArea] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [doneMessage, setDoneMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30_000);
    try {
      if (accountType === "STAFF") {
        await authApi.staffSignup(
          {
            email: email.trim(),
            password,
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            role,
            area: area.trim() || undefined,
          },
          controller.signal
        );
        setDoneMessage(
          "Your staff registration has been submitted. An Owner or Editor-in-Chief will review and approve your account before your first sign-in."
        );
      } else {
        await authApi.signup(email.trim(), password, controller.signal);
        setDoneMessage(
          "Your reader account has been created successfully. You may now sign in."
        );
      }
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

  if (doneMessage) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#F5F7F5] p-4 font-sans text-neutral-900">
        <div className="w-full max-w-md bg-white border border-[#DCD8CE] border-t-4 border-t-[#167A37] p-8 shadow-sm space-y-5 text-center">
          <CheckCircle2 className="w-12 h-12 text-[#167A37] mx-auto" />
          <h1 className="font-display-bn text-xl font-bold text-[#121212]">
            Registration Received
          </h1>
          <p className="text-sm text-neutral-600 leading-relaxed">{doneMessage}</p>
          <Link href="/admin/login" className="block">
            <Button className="w-full bg-[#167A37] hover:bg-[#0F5C28]">
              Go to Sign In
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid place-items-center bg-[#F5F7F5] p-4 font-sans text-neutral-900">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white border border-[#DCD8CE] border-t-4 border-t-[#167A37] p-8 shadow-sm space-y-4"
      >
        <div className="text-center mb-2">
          <Link href="/" className="inline-flex flex-col items-center gap-2 group">
            <img
              src="/images/padma-news-logo.png"
              alt="PADMA NEWS"
              className="h-11 w-auto object-contain"
            />
          </Link>
          <h1 className="font-display-bn text-xl font-bold mt-4 text-[#121212]">
            Create Account
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Register as a correspondent/editor (requires approval) or reader.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-lg bg-neutral-100 p-1">
          <button
            type="button"
            onClick={() => setAccountType("STAFF")}
            className={`rounded-md py-1.5 text-xs font-bold transition-colors ${
              accountType === "STAFF"
                ? "bg-white text-[#167A37] shadow-2xs"
                : "text-neutral-600"
            }`}
          >
            Newsroom Staff
          </button>
          <button
            type="button"
            onClick={() => setAccountType("READER")}
            className={`rounded-md py-1.5 text-xs font-bold transition-colors ${
              accountType === "READER"
                ? "bg-white text-[#167A37] shadow-2xs"
                : "text-neutral-600"
            }`}
          >
            Reader
          </button>
        </div>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-2.5 rounded">
            {error}
          </div>
        )}

        {accountType === "STAFF" && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="fname">First Name *</Label>
                <Input
                  id="fname"
                  required
                  placeholder="Rahim"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="lname">Last Name *</Label>
                <Input
                  id="lname"
                  required
                  placeholder="Ahmed"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="role">Staff Role *</Label>
                <Select
                  id="role"
                  value={role}
                  onChange={setRole}
                  options={[
                    { value: "REPORTER", label: "Reporter" },
                    { value: "EDITOR", label: "Editor" },
                  ]}
                />
              </div>
              <div>
                <Label htmlFor="area">Coverage Area</Label>
                <Input
                  id="area"
                  placeholder="e.g. Dhaka"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>
            </div>
          </>
        )}

        <div>
          <Label htmlFor="email">Email Address *</Label>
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
          <Label htmlFor="password">Password (minimum 8 characters) *</Label>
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
          {loading ? "Submitting…" : accountType === "STAFF" ? "Submit Staff Application" : "Register"}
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
