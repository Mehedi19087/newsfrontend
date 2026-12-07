"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, RotateCcw, RefreshCw } from "lucide-react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { articlesApi } from "@/lib/api-client.js";
import { Button, Textarea } from "@/components/admin/ui.jsx";
import { categoryDisplayName } from "@/lib/brand.js";

export default function PendingArticlesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [rejectingSlug, setRejectingSlug] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [expandedSlug, setExpandedSlug] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    articlesApi
      .editorList("PENDING")
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message || "Failed to load pending queue."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    articlesApi
      .editorList("PENDING")
      .then((data) => {
        if (active) setItems(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load pending queue.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const remove = (slug) => setItems((prev) => prev.filter((a) => a.slug !== slug));

  const handleApprove = async (slug) => {
    setActionError(null);
    try {
      await articlesApi.approve(slug);
      remove(slug);
    } catch (err) {
      setActionError(err.message || "Approval failed.");
    }
  };

  const handleReject = async (slug) => {
    if (!feedback.trim()) return;
    setActionError(null);
    try {
      await articlesApi.reject(slug, feedback.trim());
      remove(slug);
      setRejectingSlug(null);
      setFeedback("");
    } catch (err) {
      setActionError(err.message || "Failed to return article.");
    }
  };

  const handleRecall = async (slug) => {
    setActionError(null);
    try {
      await articlesApi.recall(slug);
      remove(slug);
    } catch (err) {
      setActionError(err.message || "Failed to recall to drafts.");
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Pending Editorial Approval"
        description="Review correspondent submissions before publication"
      >
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </PageHeader>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded mb-4">
          {error}
        </div>
      )}

      {actionError && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded mb-4">
          {actionError}
        </div>
      )}

      {loading ? (
        <p className="text-neutral-500 text-sm">Loading…</p>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-lg border p-12 text-center text-neutral-500 shadow-sm">
          No articles are currently awaiting editorial review.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((a) => {
            const authorName =
              [a.author?.first_name, a.author?.last_name].filter(Boolean).join(" ") ||
              a.author_name ||
              a.author_email ||
              a.author?.email ||
              a.author_label_display ||
              "Staff";
            const isExpanded = expandedSlug === a.slug;
            const thumb = a.featured_image || a.featured_image_url;

            return (
              <div
                key={a.id}
                className="bg-white rounded-lg border border-neutral-200 p-5 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3
                      className="font-bold text-lg text-neutral-900 hover:text-[#167A37] cursor-pointer transition-colors"
                      onClick={() => setExpandedSlug(isExpanded ? null : a.slug)}
                    >
                      {a.title}
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1">
                      Author: <strong className="text-neutral-800">{authorName}</strong> •
                      Section: {categoryDisplayName(a.category?.slug, a.category?.name)} •
                      Submitted: {new Date(a.created_at).toLocaleDateString("en-GB")}
                    </p>

                    {thumb && (
                      <div className="mt-3">
                        <img
                          src={thumb}
                          alt=""
                          className="h-32 rounded border object-cover"
                        />
                      </div>
                    )}

                    {a.content && (
                      <p
                        className={`text-sm text-neutral-700 mt-3 whitespace-pre-line leading-relaxed ${
                          isExpanded ? "" : "line-clamp-3"
                        }`}
                      >
                        {a.content}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => setExpandedSlug(isExpanded ? null : a.slug)}
                      className="text-xs text-[#167A37] hover:underline mt-2 font-medium cursor-pointer"
                    >
                      {isExpanded ? "Show less ▲" : "Read full draft ▼"}
                    </button>
                  </div>

                  <div className="flex sm:flex-col gap-2 shrink-0 self-end sm:self-start">
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleApprove(a.slug)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve &amp; Publish
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setRejectingSlug(a.slug)}
                    >
                      <XCircle className="w-4 h-4" />
                      Return
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRecall(a.slug)}
                    >
                      <RotateCcw className="w-4 h-4" />
                      Move to Drafts
                    </Button>
                  </div>
                </div>

                {rejectingSlug === a.slug && (
                  <div className="mt-4 pt-4 border-t space-y-3 bg-neutral-50 p-3 rounded">
                    <p className="text-xs font-semibold text-neutral-700">
                      Editorial feedback for correspondent:
                    </p>
                    <Textarea
                      rows={3}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Explain what needs revision…"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={!feedback.trim()}
                        onClick={() => handleReject(a.slug)}
                      >
                        Confirm Return
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRejectingSlug(null);
                          setFeedback("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}
