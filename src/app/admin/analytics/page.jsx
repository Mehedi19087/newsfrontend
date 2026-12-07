"use client";

import { useEffect, useState } from "react";
import { Eye, FileCheck2, Clock, Megaphone, RefreshCw, FolderTree, FileText } from "lucide-react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { AnalyticsTabs } from "@/components/admin/AnalyticsTabs.jsx";
import { analyticsApi } from "@/lib/api-client.js";
import { Button, Card, CardContent } from "@/components/admin/ui.jsx";

export default function AnalyticsOverviewPage() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = (targetDays = days) => {
    setLoading(true);
    setError(null);
    analyticsApi
      .overview({ days: targetDays })
      .then(setData)
      .catch((e) => setError(e.message || "Failed to load analytics."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    analyticsApi
      .overview({ days })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((e) => {
        if (active) setError(e.message || "Failed to load analytics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [days]);

  const totalViews = data?.views_in_period ?? data?.total_views ?? 0;
  const publishedCount = data?.articles?.published ?? data?.published_articles ?? 0;
  const pendingCount = data?.articles?.pending ?? data?.pending_articles ?? 0;
  const activeAds = data?.active_ads_count ?? data?.active_ads ?? 0;
  const draftCount = data?.articles?.draft ?? 0;
  const rejectedCount = data?.articles?.rejected ?? 0;
  const totalArticles = data?.articles?.total ?? publishedCount + pendingCount + draftCount + rejectedCount;
  const categoriesCount = data?.categories_count ?? 0;

  return (
    <AdminLayout>
      <PageHeader
        title="Analytics & Readership"
        description="Overview of audience engagement and editorial reach"
      >
        <select
          aria-label="Analytics Period"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="h-9 rounded border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-700"
        >
          <option value={7}>Last 7 Days</option>
          <option value={30}>Last 30 Days</option>
          <option value={90}>Last 90 Days</option>
          <option value={365}>Last 365 Days</option>
        </select>
        <Button variant="outline" size="sm" onClick={() => load(days)} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </PageHeader>

      <AnalyticsTabs />

      {error && (
        <div className="mb-4 p-3 rounded border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-sm text-neutral-400">Loading…</div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-neutral-500 uppercase">
                    Views ({days}d)
                  </p>
                  <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                    {totalViews.toLocaleString("en-GB")}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 grid place-items-center">
                  <Eye className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-neutral-500 uppercase">
                    Published Articles
                  </p>
                  <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                    {publishedCount.toLocaleString("en-GB")}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center">
                  <FileCheck2 className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-neutral-500 uppercase">
                    Pending Approval
                  </p>
                  <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                    {pendingCount.toLocaleString("en-GB")}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 grid place-items-center">
                  <Clock className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-neutral-500 uppercase">
                    Active Adverts
                  </p>
                  <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                    {activeAds.toLocaleString("en-GB")}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 grid place-items-center">
                  <Megaphone className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-neutral-500 uppercase">Total Articles</p>
                  <p className="text-xl font-bold text-neutral-900 mt-0.5">
                    {totalArticles.toLocaleString("en-GB")}
                  </p>
                </div>
                <FileText className="w-4 h-4 text-neutral-400" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-[11px] font-semibold text-neutral-500 uppercase">Drafts</p>
                <p className="text-xl font-bold text-neutral-900 mt-0.5">
                  {draftCount.toLocaleString("en-GB")}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-[11px] font-semibold text-neutral-500 uppercase">Returned</p>
                <p className="text-xl font-bold text-neutral-900 mt-0.5">
                  {rejectedCount.toLocaleString("en-GB")}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-neutral-500 uppercase">Categories</p>
                  <p className="text-xl font-bold text-neutral-900 mt-0.5">
                    {categoriesCount.toLocaleString("en-GB")}
                  </p>
                </div>
                <FolderTree className="w-4 h-4 text-[#167A37]" />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
