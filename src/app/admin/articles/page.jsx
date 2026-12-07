"use client";

import Link from "@/lib/router";
import { useRouter, useSearchParams } from "@/lib/router";
import { Suspense, useCallback, useEffect, useState } from "react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { articlesApi, isEditorRole } from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { Button, Input, Badge, Dialog } from "@/components/admin/ui.jsx";
import { categoryDisplayName } from "@/lib/brand.js";
import {
  FilePlus2,
  RefreshCw,
  Search,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  RotateCcw,
  AlertCircle,
} from "lucide-react";

const STATUS_TABS = [
  { value: "ALL", label: "All" },
  { value: "DRAFT", label: "Drafts" },
  { value: "PENDING", label: "Pending Review" },
  { value: "PUBLISHED", label: "Published" },
  { value: "REJECTED", label: "Returned" },
];

function statusBadge(status) {
  switch (status) {
    case "PUBLISHED":
      return <Badge variant="success">Published</Badge>;
    case "PENDING":
      return <Badge variant="warning">Pending Review</Badge>;
    case "REJECTED":
      return <Badge variant="destructive">Returned</Badge>;
    case "DRAFT":
    default:
      return <Badge variant="secondary">Draft</Badge>;
  }
}

function ArticlesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentStatus = searchParams.get("status") || "ALL";
  const { user } = useAdminAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [processingSlug, setProcessingSlug] = useState(null);

  const [previewArticle, setPreviewArticle] = useState(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectSlug, setRejectSlug] = useState(null);
  const [rejectFeedback, setRejectFeedback] = useState("");

  const isEditor = isEditorRole(user?.role);

  const fetchArticles = useCallback(() => {
    setLoading(true);
    setError(null);
    articlesApi
      .editorList(currentStatus === "ALL" ? undefined : currentStatus)
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message || "Failed to load articles."))
      .finally(() => setLoading(false));
  }, [currentStatus]);

  useEffect(() => {
    let active = true;
    articlesApi
      .editorList(currentStatus === "ALL" ? undefined : currentStatus)
      .then((data) => {
        if (active) {
          setItems(Array.isArray(data) ? data : []);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load articles.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentStatus]);

  const setStatus = (status) => {
    const params = new URLSearchParams(searchParams);
    if (status === "ALL") params.delete("status");
    else params.set("status", status);
    router.push(`/admin/articles?${params.toString()}`);
  };

  const handleDelete = async (slug) => {
    if (!confirm("Are you sure you wish to delete this article?")) return;
    setProcessingSlug(slug);
    try {
      await articlesApi.remove(slug);
      setItems((prev) => prev.filter((a) => a.slug !== slug));
      setSuccessMsg("Article deleted successfully.");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      alert(err.message || "Failed to delete article.");
    } finally {
      setProcessingSlug(null);
    }
  };

  const handleApprove = async (slug) => {
    setProcessingSlug(slug);
    try {
      await articlesApi.approve(slug);
      setSuccessMsg("Article approved and published.");
      setTimeout(() => setSuccessMsg(null), 3000);
      fetchArticles();
    } catch (err) {
      alert(err.message || "Approval failed.");
    } finally {
      setProcessingSlug(null);
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectSlug) return;
    try {
      await articlesApi.reject(rejectSlug, rejectFeedback.trim());
      setRejectDialogOpen(false);
      setRejectFeedback("");
      setRejectSlug(null);
      setSuccessMsg("Article returned to correspondent for revision.");
      setTimeout(() => setSuccessMsg(null), 3000);
      fetchArticles();
    } catch (err) {
      alert(err.message || "Failed to return article.");
    }
  };

  const handleRecall = async (slug) => {
    setProcessingSlug(slug);
    try {
      await articlesApi.recall(slug);
      setSuccessMsg("Article recalled to Drafts.");
      setTimeout(() => setSuccessMsg(null), 3000);
      fetchArticles();
    } catch (err) {
      alert(err.message || "Failed to recall article.");
    } finally {
      setProcessingSlug(null);
    }
  };

  const filtered = items.filter((a) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.title?.toLowerCase().includes(q) ||
      a.category?.name?.toLowerCase().includes(q) ||
      categoryDisplayName(a.category?.slug, a.category?.name).toLowerCase().includes(q) ||
      a.author_email?.toLowerCase().includes(q) ||
      a.author_name?.toLowerCase().includes(q) ||
      a.author?.email?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout>
      <PageHeader
        title="All Articles"
        description="Manage drafts, submissions, and published dispatches"
      >
        <Button variant="outline" size="sm" onClick={fetchArticles} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
        <Link href="/admin/articles/new">
          <Button variant="default" size="sm" className="bg-[#167A37] hover:bg-[#0F5C28]">
            <FilePlus2 className="w-4 h-4" />
            New Article
          </Button>
        </Link>
      </PageHeader>

      {successMsg && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-sm flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-4">
        <div className="flex flex-wrap gap-1 border-b sm:border-b-0 pb-2 sm:pb-0">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatus(tab.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                currentStatus === tab.value
                  ? "bg-[#167A37] text-white"
                  : "bg-white border text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
          <Input
            placeholder="Filter articles…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b bg-neutral-50/80 text-neutral-600 font-semibold uppercase tracking-wider">
                <th className="px-4 py-3">Headline</th>
                <th className="px-4 py-3">Section</th>
                <th className="px-4 py-3">Correspondent</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-neutral-400">
                    Loading…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-neutral-400">
                    No articles found.
                  </td>
                </tr>
              ) : (
                filtered.map((article) => {
                  const authorName =
                    [article.author?.first_name, article.author?.last_name]
                      .filter(Boolean)
                      .join(" ") ||
                    article.author_name ||
                    article.author_email ||
                    article.author?.email ||
                    article.author_label_display ||
                    "Staff";
                  return (
                    <tr key={article.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-4 py-3 max-w-md">
                        <p className="font-semibold text-neutral-900 text-sm line-clamp-1">
                          {article.title}
                        </p>
                        {article.is_breaking && (
                          <span className="inline-block mt-0.5 text-[10px] text-red-600 font-bold uppercase">
                            • Breaking News
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-neutral-600 whitespace-nowrap">
                        {categoryDisplayName(article.category?.slug, article.category?.name)}
                      </td>
                      <td className="px-4 py-3 text-neutral-600 whitespace-nowrap">
                        <span className="font-medium text-neutral-800">{authorName}</span>
                        {(article.author_label_display || article.author?.role) && (
                          <span className="block text-[10px] text-neutral-400">
                            {article.author_label_display || article.author?.role}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-neutral-500 whitespace-nowrap">
                        {article.published_at
                          ? new Date(article.published_at).toLocaleDateString("en-GB")
                          : new Date(article.created_at).toLocaleDateString("en-GB")}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {statusBadge(article.status)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            title="Preview"
                            onClick={() => setPreviewArticle(article)}
                            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded hover:bg-neutral-100"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <Link href={`/admin/articles/${encodeURIComponent(article.slug)}/edit`}>
                            <button
                              type="button"
                              title="Edit"
                              className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded hover:bg-neutral-100"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          </Link>
                          {isEditor && article.status === "PENDING" && (
                            <>
                              <button
                                type="button"
                                title="Approve & Publish"
                                onClick={() => handleApprove(article.slug)}
                                disabled={processingSlug === article.slug}
                                className="p-1.5 text-emerald-600 hover:text-emerald-700 rounded hover:bg-emerald-50"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                title="Return for Revision"
                                onClick={() => {
                                  setRejectSlug(article.slug);
                                  setRejectDialogOpen(true);
                                }}
                                className="p-1.5 text-amber-600 hover:text-amber-700 rounded hover:bg-amber-50"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {article.status !== "DRAFT" && (
                            <button
                              type="button"
                              title="Recall to Drafts"
                              onClick={() => handleRecall(article.slug)}
                              disabled={processingSlug === article.slug}
                              className="p-1.5 text-neutral-500 hover:text-[#167A37] rounded hover:bg-emerald-50"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            title="Delete"
                            onClick={() => handleDelete(article.slug)}
                            disabled={processingSlug === article.slug}
                            className="p-1.5 text-red-500 hover:text-red-700 rounded hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog
        open={Boolean(previewArticle)}
        onOpenChange={(open) => !open && setPreviewArticle(null)}
        title={previewArticle?.title}
        description={`Section: ${categoryDisplayName(
          previewArticle?.category?.slug,
          previewArticle?.category?.name
        )}`}
        footer={
          <Button variant="outline" onClick={() => setPreviewArticle(null)}>
            Close
          </Button>
        }
      >
        {previewArticle && (
          <div className="space-y-4 text-xs text-neutral-700">
            {(previewArticle.featured_image || previewArticle.featured_image_url) && (
              <img
                src={previewArticle.featured_image || previewArticle.featured_image_url}
                alt=""
                className="w-full h-48 object-cover rounded border"
              />
            )}
            <div className="p-3 bg-neutral-50 rounded border space-y-1">
              <p>
                <strong>Author:</strong>{" "}
                {[previewArticle.author?.first_name, previewArticle.author?.last_name]
                  .filter(Boolean)
                  .join(" ") ||
                  previewArticle.author_name ||
                  previewArticle.author_email ||
                  previewArticle.author?.email ||
                  previewArticle.author_label_display}
              </p>
              <p>
                <strong>Status:</strong> {previewArticle.status}
              </p>
              {previewArticle.rejection_feedback && (
                <p className="text-red-600">
                  <strong>Editorial Notes:</strong> {previewArticle.rejection_feedback}
                </p>
              )}
            </div>
            <div className="whitespace-pre-line leading-relaxed max-h-60 overflow-y-auto border p-3 rounded">
              {previewArticle.content}
            </div>
          </div>
        )}
      </Dialog>

      <Dialog
        open={rejectDialogOpen}
        onOpenChange={setRejectDialogOpen}
        title="Return Article for Revision"
        description="Provide clear editorial notes explaining the required revisions."
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRejectSubmit}>
              Confirm Return
            </Button>
          </>
        }
      >
        <textarea
          rows={4}
          value={rejectFeedback}
          onChange={(e) => setRejectFeedback(e.target.value)}
          placeholder="Outline the necessary factual or stylistic revisions…"
          className="w-full border border-neutral-300 rounded p-2 text-xs focus:ring-2 focus:ring-neutral-400 outline-none"
        />
      </Dialog>
    </AdminLayout>
  );
}

export default function ArticlesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-neutral-500">Loading…</div>
      }
    >
      <ArticlesContent />
    </Suspense>
  );
}
