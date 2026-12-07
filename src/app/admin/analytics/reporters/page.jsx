"use client";

import { useEffect, useState } from "react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { AnalyticsTabs } from "@/components/admin/AnalyticsTabs.jsx";
import { analyticsApi } from "@/lib/api-client.js";
import { Badge } from "@/components/admin/ui.jsx";

export default function ReportersAnalyticsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    analyticsApi
      .reporters({ days: 30 })
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message || "Failed to load correspondent analytics."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <PageHeader
        title="Correspondent Leaderboard"
        description="Published output and cumulative readership per staff member"
      />
      <AnalyticsTabs />

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-sm text-neutral-400">Loading…</div>
      ) : items.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 text-center text-sm text-neutral-400">
          No correspondent analytics available yet.
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-50/80 border-b text-neutral-600 uppercase font-semibold">
                  <th className="px-4 py-3 w-12">#</th>
                  <th className="px-4 py-3">Staff Member</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3 text-right">Published</th>
                  <th className="px-4 py-3 text-right">Total Views</th>
                  <th className="px-4 py-3 text-right">Avg Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {items.map((it, idx) => {
                  const email = it.email || it.article__author__email || "";
                  const displayName =
                    it.name && it.name !== email ? `${it.name} (${email})` : email;
                  const count = it.published_articles ?? it.articles ?? 0;
                  const views = it.views ?? 0;
                  return (
                    <tr key={it.id || it.article__author_id || idx} className="hover:bg-neutral-50">
                      <td className="px-4 py-3 text-neutral-400 font-mono">{idx + 1}</td>
                      <td className="px-4 py-3 font-medium text-neutral-900">
                        {displayName || "Staff"}
                      </td>
                      <td className="px-4 py-3">
                        {it.role ? <Badge variant="secondary">{it.role}</Badge> : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        {count.toLocaleString("en-GB")}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-neutral-900 font-mono">
                        {views.toLocaleString("en-GB")}
                      </td>
                      <td className="px-4 py-3 text-right text-neutral-600 font-mono">
                        {count ? Math.round(views / count).toLocaleString("en-GB") : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
