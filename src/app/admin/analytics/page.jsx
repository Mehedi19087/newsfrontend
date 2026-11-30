"use client";

import { useEffect, useState } from "react";
import { Eye, FileCheck2, Clock, Megaphone, RefreshCw } from "lucide-react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { AnalyticsTabs } from "@/components/admin/AnalyticsTabs.jsx";
import { analyticsApi } from "@/lib/api-client.js";
import { Button, Card, CardContent } from "@/components/admin/ui.jsx";

export default function AnalyticsOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    analyticsApi
      .overview()
      .then(setData)
      .catch((e) => setError(e.message || "Failed to load analytics."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    analyticsApi
      .overview()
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
  }, []);

  return (
    <AdminLayout>
      <PageHeader
        title="Analytics & Readership"
        description="Overview of audience engagement and editorial reach"
      >
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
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
                  <p className="text-xs font-semibold text-neutral-500 uppercase">Total Views</p>
                  <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                    {data?.total_views?.toLocaleString("en-GB") ?? 0}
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
                  <p className="text-xs font-semibold text-neutral-500 uppercase">Published Articles</p>
                  <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                    {data?.published_articles?.toLocaleString("en-GB") ?? 0}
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
                  <p className="text-xs font-semibold text-neutral-500 uppercase">Pending Approval</p>
                  <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                    {data?.pending_articles?.toLocaleString("en-GB") ?? 0}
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
                  <p className="text-xs font-semibold text-neutral-500 uppercase">Active Adverts</p>
                  <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                    {data?.active_ads?.toLocaleString("en-GB") ?? 0}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 grid place-items-center">
                  <Megaphone className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          {Array.isArray(data?.views_by_day) && data.views_by_day.length > 0 && (
            <div className="bg-white border rounded-lg overflow-hidden shadow-sm">
              <div className="p-4 border-b font-bold text-sm text-neutral-900">
                Daily Views (Last 7 Days)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-neutral-50 border-b text-neutral-600 uppercase">
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Views</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {data.views_by_day.map((row) => (
                      <tr key={row.day} className="hover:bg-neutral-50">
                        <td className="px-4 py-3 font-mono">{row.day}</td>
                        <td className="px-4 py-3 text-right font-bold text-neutral-900">
                          {row.count?.toLocaleString("en-GB")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
