"use client";

import { useEffect, useState } from "react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { AnalyticsTabs } from "@/components/admin/AnalyticsTabs.jsx";
import { analyticsApi } from "@/lib/api-client.js";
import { categoryDisplayName } from "@/lib/brand.js";

export default function CategoriesAnalyticsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    analyticsApi
      .categories({ days: 30 })
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message || "Failed to load section analytics."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <PageHeader
        title="Section Performance"
        description="Readership and article distribution across editorial sections"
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
          No section analytics available yet.
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-50/80 border-b text-neutral-600 uppercase font-semibold">
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3 text-right">Published Articles</th>
                  <th className="px-4 py-3 text-right">Total Views</th>
                  <th className="px-4 py-3 text-right">Avg Views / Article</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {items.map((it, idx) => {
                  const slug = it.slug || it.article__category__slug || "";
                  const name = it.name || it.article__category__name || "";
                  const count = it.published_articles ?? it.articles ?? 0;
                  const views = it.views ?? 0;
                  return (
                    <tr key={it.id || it.article__category_id || idx} className="hover:bg-neutral-50">
                      <td className="px-4 py-3 font-semibold text-neutral-900">
                        {categoryDisplayName(slug, name)}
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
