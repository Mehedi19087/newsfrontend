"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Trash2,
  Send,
  Eye,
  Key,
} from "lucide-react";
import { FacebookIcon } from "@/components/common/SocialIcons.jsx";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { facebookApi, articlesApi } from "@/lib/api-client.js";
import { Button, Input, Label, Switch, Badge, Dialog } from "@/components/admin/ui.jsx";
import { categoryDisplayName } from "@/lib/brand.js";

export default function FacebookIntegrationPage() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [notification, setNotification] = useState(null);

  const [recentArticles, setRecentArticles] = useState([]);
  const [loadingArticles, setLoadingArticles] = useState(false);
  const [publishingSlug, setPublishingSlug] = useState(null);
  const [previewCardUrl, setPreviewCardUrl] = useState(null);

  const [tokenModalOpen, setTokenModalOpen] = useState(false);
  const [inputToken, setInputToken] = useState("");
  const [inputPageId, setInputPageId] = useState("");
  const [submittingToken, setSubmittingToken] = useState(false);

  const loadPages = useCallback(async () => {
    setLoading(true);
    try {
      const data = await facebookApi.getPages();
      setPages(Array.isArray(data) ? data : []);
    } catch (err) {
      setNotification({
        type: "error",
        text: err.message || "Unable to load connected Facebook Pages.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const loadArticles = useCallback(async () => {
    setLoadingArticles(true);
    try {
      const articles = await articlesApi.list();
      const list = Array.isArray(articles) ? articles : [];
      setRecentArticles(list.filter((a) => a.status === "PUBLISHED").slice(0, 10));
    } catch (err) {
      console.error("Failed loading recent articles:", err);
    } finally {
      setLoadingArticles(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    facebookApi
      .getPages()
      .then((data) => {
        if (active) setPages(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) {
          setNotification({
            type: "error",
            text: err.message || "Unable to load connected Facebook Pages.",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    articlesApi
      .list()
      .then((articles) => {
        if (!active) return;
        const list = Array.isArray(articles) ? articles : [];
        setRecentArticles(list.filter((a) => a.status === "PUBLISHED").slice(0, 10));
      })
      .catch((err) => {
        console.error("Failed loading recent articles:", err);
      })
      .finally(() => {
        if (active) setLoadingArticles(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleConnectOAuth = async () => {
    setConnecting(true);
    try {
      const res = await facebookApi.getAuthUrl();
      if (res?.auth_url) {
        window.location.href = res.auth_url;
      }
    } catch (err) {
      setNotification({
        type: "error",
        text: err.message || "Unable to retrieve Facebook authorisation URL.",
      });
      setConnecting(false);
    }
  };

  const handleManualTokenSubmit = async (e) => {
    e.preventDefault();
    if (!inputToken.trim()) return;
    setSubmittingToken(true);
    try {
      await facebookApi.connectWithToken({
        access_token: inputToken.trim(),
        page_id: inputPageId.trim() || undefined,
      });
      setTokenModalOpen(false);
      setInputToken("");
      setInputPageId("");
      setNotification({
        type: "success",
        text: "Facebook Page connected successfully.",
      });
      loadPages();
    } catch (err) {
      alert(err.message || "Connection failed. Please verify the Page Access Token.");
    } finally {
      setSubmittingToken(false);
    }
  };

  const handleToggleAutoPost = async (page) => {
    try {
      const updated = await facebookApi.updatePage(page.id, {
        auto_post: !page.auto_post,
      });
      setPages((prev) =>
        prev.map((p) => (p.id === page.id ? { ...p, auto_post: updated.auto_post } : p))
      );
    } catch (err) {
      alert(err.message || "Failed to update auto-publish setting.");
    }
  };

  const handleDisconnect = async (id) => {
    if (!confirm("Are you sure you wish to disconnect this Facebook Page?")) return;
    try {
      await facebookApi.disconnectPage(id);
      setPages((prev) => prev.filter((p) => p.id !== id));
      setNotification({ type: "success", text: "Facebook Page disconnected." });
    } catch (err) {
      alert(err.message || "Failed to disconnect page.");
    }
  };

  const handlePublish = async (slug) => {
    setPublishingSlug(slug);
    try {
      const res = await facebookApi.publishToFacebook(slug);
      const success = res?.results?.some((r) => r.status === "SUCCESS");
      if (success) {
        setNotification({
          type: "success",
          text: "Article published to Facebook successfully.",
        });
        loadArticles();
      } else {
        const errorMsg =
          res?.results?.[0]?.error || res?.detail || "Publishing failed.";
        setNotification({ type: "error", text: errorMsg });
      }
    } catch (err) {
      setNotification({ type: "error", text: err.message || "Publishing failed." });
    } finally {
      setPublishingSlug(null);
    }
  };

  const handlePreviewPhotocard = async (slug) => {
    try {
      const res = await facebookApi.generatePhotocard(slug);
      if (res?.share_card_url || res?.photocard_url) {
        setPreviewCardUrl(res.share_card_url || res.photocard_url);
      } else {
        alert("Photocard preview is unavailable.");
      }
    } catch (err) {
      alert(err.message || "Failed to generate photocard.");
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Facebook Page Automation"
        description="Connect Facebook Pages for automated AI photocards and instant social distribution"
      >
        <Button variant="outline" size="sm" onClick={loadPages} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </PageHeader>

      {notification && (
        <div
          className={`mb-6 p-4 rounded-lg border text-sm flex items-center justify-between gap-3 ${
            notification.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{notification.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-neutral-900">Connected Facebook Pages</h2>
          <div className="flex gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={handleConnectOAuth}
              disabled={connecting}
              className="bg-[#1877F2] hover:bg-[#166fe5] text-white"
            >
              <FacebookIcon size={16} className="w-4 h-4" />
              {connecting ? "Connecting…" : "Connect via Facebook"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTokenModalOpen(true)}
            >
              <Key className="w-4 h-4" />
              Connect via Token
            </Button>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-sm text-neutral-400">
              Loading connected pages…
            </div>
          ) : pages.length === 0 ? (
            <div className="p-8 text-center text-neutral-500 text-sm">
              No Facebook Pages connected yet. Use the buttons above to link a page.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-neutral-50/80 border-b text-neutral-600 uppercase font-semibold">
                    <th className="px-4 py-3">Page Name</th>
                    <th className="px-4 py-3">Page ID</th>
                    <th className="px-4 py-3">Auto-Publish</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {pages.map((p) => (
                    <tr key={p.id} className="hover:bg-neutral-50">
                      <td className="px-4 py-3 font-semibold text-neutral-900">
                        {p.page_name}
                      </td>
                      <td className="px-4 py-3 font-mono text-neutral-500">{p.page_id}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={Boolean(p.auto_post)}
                            onCheckedChange={() => handleToggleAutoPost(p)}
                          />
                          <span className="text-[11px] text-neutral-500">
                            {p.auto_post ? "Enabled" : "Off"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={p.is_active ? "success" : "secondary"}>
                          {p.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDisconnect(p.id)}
                          className="p-1.5 text-red-500 hover:text-red-700 rounded hover:bg-red-50"
                          title="Disconnect page"
                        >
                          <Trash2 className="w-4 h-4" />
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

      <div>
        <h2 className="text-base font-bold text-neutral-900 mb-2">
          Manual Publishing &amp; Photocard Preview
        </h2>
        <p className="text-xs text-neutral-500 mb-4">
          Generate social photocards and share recently published dispatches immediately.
        </p>

        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden shadow-sm">
          {loadingArticles ? (
            <div className="p-8 text-center text-sm text-neutral-400">
              Loading dispatches…
            </div>
          ) : recentArticles.length === 0 ? (
            <div className="p-8 text-center text-sm text-neutral-400">
              No published articles available.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-neutral-50/80 border-b text-neutral-600 uppercase font-semibold">
                    <th className="px-4 py-3">Headline</th>
                    <th className="px-4 py-3">Section</th>
                    <th className="px-4 py-3">Facebook Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {recentArticles.map((art) => (
                    <tr key={art.id} className="hover:bg-neutral-50">
                      <td className="px-4 py-3 max-w-md">
                        <p className="font-semibold text-neutral-900 line-clamp-1">
                          {art.title}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-neutral-500 whitespace-nowrap">
                        {categoryDisplayName(art.category?.slug, art.category?.name)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {art.facebook_posted ? (
                          <div className="flex items-center gap-1.5 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Published</span>
                            {art.facebook_post_url && (
                              <a
                                href={art.facebook_post_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 hover:underline inline-flex items-center ml-1"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        ) : (
                          <span className="text-neutral-400">Not posted</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handlePreviewPhotocard(art.slug)}
                            className="inline-flex items-center gap-1 text-xs text-neutral-600 hover:text-neutral-900 border px-2 py-1 rounded hover:bg-neutral-100"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Photocard
                          </button>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handlePublish(art.slug)}
                            disabled={publishingSlug === art.slug || pages.length === 0}
                            className="text-xs h-7 px-2.5 bg-[#006A4E] hover:bg-[#004D38]"
                          >
                            <Send className="w-3 h-3" />
                            {publishingSlug === art.slug ? "Posting…" : "Post Now"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Dialog
        open={Boolean(previewCardUrl)}
        onOpenChange={(open) => !open && setPreviewCardUrl(null)}
        title="Automated Photocard Preview"
        description="This generated graphic will accompany the Facebook post."
        footer={
          <Button variant="outline" onClick={() => setPreviewCardUrl(null)}>
            Close
          </Button>
        }
      >
        {previewCardUrl && (
          <div className="text-center">
            <img
              src={previewCardUrl}
              alt="Photocard preview"
              className="w-full max-h-[420px] object-contain rounded border mx-auto shadow-sm"
            />
          </div>
        )}
      </Dialog>

      <Dialog
        open={tokenModalOpen}
        onOpenChange={setTokenModalOpen}
        title="Manual Page Access Token"
        description="Paste a valid Page Access Token from your Meta Developer dashboard."
      >
        <form onSubmit={handleManualTokenSubmit} className="space-y-4 pt-2">
          <div>
            <Label htmlFor="token">Page Access Token *</Label>
            <Input
              id="token"
              required
              value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              placeholder="EAA..."
            />
          </div>
          <div>
            <Label htmlFor="pageId">Page ID (optional)</Label>
            <Input
              id="pageId"
              value={inputPageId}
              onChange={(e) => setInputPageId(e.target.value)}
              placeholder="1234567890..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTokenModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submittingToken}
              className="bg-[#006A4E] hover:bg-[#004D38]"
            >
              {submittingToken ? "Connecting…" : "Connect Page"}
            </Button>
          </div>
        </form>
      </Dialog>
    </AdminLayout>
  );
}
